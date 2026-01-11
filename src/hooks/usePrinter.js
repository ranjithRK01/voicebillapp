
import { useState, useEffect, useCallback } from 'react';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { BluetoothEscposPrinter, BluetoothManager } from '@vardrz/react-native-bluetooth-escpos-printer';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const usePrinter = () => {
    const [printers, setPrinters] = useState([]);
    const [pairedPrinters, setPairedPrinters] = useState([]);
    const [connectedPrinter, setConnectedPrinter] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    useEffect(() => {
        checkPermissions();
        tryAutoConnect();
    }, []);

    const tryAutoConnect = async () => {
        try {
            const saved = await AsyncStorage.getItem('savedPrinter');
            if (saved) {
                const printer = JSON.parse(saved);
                if (printer && printer.address) {
                    console.log("Found saved printer, auto-connecting...", printer);
                    setConnectedPrinter(printer); // Optimistic update
                    await connectToPrinter(printer.address, printer.name, true);
                }
            }
        } catch (e) {
            console.log("Auto connect failed", e);
        }
    };

    const checkPermissions = async () => {
        if (Platform.OS === 'android') {
            try {
                const bluetoothConnect = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT
                );
                const bluetoothScan = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN
                );
                const location = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                );

                if (
                    bluetoothConnect === PermissionsAndroid.RESULTS.GRANTED &&
                    bluetoothScan === PermissionsAndroid.RESULTS.GRANTED &&
                    location === PermissionsAndroid.RESULTS.GRANTED
                ) {
                    console.log('Permissions granted');
                    loadPairedDevices();
                } else {
                    let locationStatus = await Location.requestForegroundPermissionsAsync();
                    if (locationStatus.status !== 'granted') {
                        Alert.alert('Permission needed', 'Location permission is required for Bluetooth scanning.');
                    } else {
                        loadPairedDevices();
                    }
                }
            } catch (err) {
                console.warn(err);
            }
        }
    };

    const loadPairedDevices = async () => {
        try {
            const result = await BluetoothManager.enableBluetooth();
            if (Array.isArray(result)) {
                const parsed = result.map(dev => {
                    if (typeof dev === 'string') {
                        try { return JSON.parse(dev); } catch (e) { return { name: 'Unknown', address: dev }; }
                    }
                    return dev;
                });
                setPairedPrinters(parsed);
            } else if (typeof result === 'string') {
                try {
                    const parsed = JSON.parse(result);
                    if (Array.isArray(parsed)) {
                        setPairedPrinters(parsed);
                    }
                } catch (e) { }
            }
        } catch (e) {
            console.log("Error loading paired devices", e);
        }
    };

    const scanDevices = async () => {
        setIsScanning(true);
        setPrinters([]);
        try {
            const result = await BluetoothManager.scanDevices();
            let foundDevices = [];
            if (typeof result === 'string') {
                try {
                    foundDevices = JSON.parse(result).found || [];
                } catch (e) { console.log(e); }
            } else if (typeof result === 'object') {
                foundDevices = result.found || [];
            }
            setPrinters(foundDevices);
        } catch (e) {
            Alert.alert('Error', 'Scanning failed: ' + (e.message || e));
        } finally {
            setIsScanning(false);
        }
    };

    const connectToPrinter = async (address, name, isAuto = false) => {
        if (!isAuto) setIsConnecting(true);
        try {
            if (!address) throw new Error("Invalid address");
            await BluetoothManager.connect(address);
            const printer = { name: name || 'Printer', address };
            setConnectedPrinter(printer);
            await AsyncStorage.setItem('savedPrinter', JSON.stringify(printer));

            if (!isAuto) {
                Alert.alert('Connected', `Successfully connected to ${name || 'Printer'}`);
            }
        } catch (e) {
            if (!isAuto) Alert.alert('Connection Failed', e.message || 'Could not connect');
            console.log("Connection failed", e);
            if (isAuto) setConnectedPrinter(null);
        } finally {
            if (!isAuto) setIsConnecting(false);
        }
    };

    const disconnectPrinter = async () => {
        try {
            setConnectedPrinter(null);
            await AsyncStorage.removeItem('savedPrinter');
            Alert.alert("Disconnected", "Printer forgotten.");
        } catch (e) {
            console.log(e);
        }
    };

    const printText = async (text, options = {}) => {
        if (!connectedPrinter) return;
        try {
            await BluetoothEscposPrinter.printText(text, options);
        } catch (e) {
            console.log("Error printing text", e);
            throw e;
        }
    };

    return {
        printers,
        pairedPrinters,
        connectedPrinter,
        isScanning,
        isConnecting,
        scanDevices,
        connectToPrinter,
        disconnectPrinter,
        printText
    };
};
