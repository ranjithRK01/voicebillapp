
import React from 'react';
import { Modal, View, Text, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../utils/theme';

const PrinterConnectionModal = ({
    visible,
    onClose,
    printers,
    pairedPrinters,
    isScanning,
    isConnecting,
    onScan,
    onConnect
}) => {
    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Printer Connection</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.scanBtn}
                        onPress={onScan}
                        disabled={isScanning}
                    >
                        {isScanning ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.scanText}>Scan for Printers</Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.sectionTitle}>Paired Printers</Text>
                    <FlatList
                        data={pairedPrinters}
                        keyExtractor={(item, index) => item.address + index}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.deviceItem}
                                onPress={() => onConnect(item.address, item.name)}
                                disabled={isConnecting}
                            >
                                <View>
                                    <Text style={styles.deviceName}>{item.name}</Text>
                                    <Text style={styles.deviceAddress}>{item.address}</Text>
                                </View>
                                {isConnecting && <ActivityIndicator size="small" />}
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={<Text style={styles.emptyText}>No paired devices</Text>}
                    />

                    <Text style={styles.sectionTitle}>Found Printers</Text>
                    <FlatList
                        data={printers}
                        keyExtractor={(item, index) => item.address + index}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.deviceItem}
                                onPress={() => onConnect(item.address, item.name)}
                                disabled={isConnecting}
                            >
                                <View>
                                    <Text style={styles.deviceName}>{item.name}</Text>
                                    <Text style={styles.deviceAddress}>{item.address}</Text>
                                </View>
                                {isConnecting && <ActivityIndicator size="small" />}
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={<Text style={styles.emptyText}>No devices found. Try scanning.</Text>}
                    />
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 20
    },
    modalView: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        maxHeight: '80%'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold'
    },
    closeBtn: {
        padding: 5
    },
    closeText: {
        color: COLORS.primary,
        fontSize: 16
    },
    scanBtn: {
        backgroundColor: COLORS.primary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15
    },
    scanText: {
        color: 'white',
        fontWeight: 'bold'
    },
    sectionTitle: {
        backgroundColor: '#F5F7FA',
        padding: 8,
        fontWeight: 'bold',
        marginTop: 10,
        marginBottom: 5
    },
    deviceItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    deviceName: {
        fontWeight: 'bold',
        fontSize: 16
    },
    deviceAddress: {
        color: '#666',
        fontSize: 12
    },
    emptyText: {
        padding: 10,
        fontStyle: 'italic',
        color: '#999',
        textAlign: 'center'
    }
});

export default PrinterConnectionModal;
