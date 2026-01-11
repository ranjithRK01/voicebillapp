
import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, SafeAreaView, TouchableOpacity, StatusBar, ActivityIndicator, Alert, Modal, Platform, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../utils/theme';
import { useMenu } from '../hooks/useMenu';
import { useCart } from '../hooks/useCart';
import { usePrinter } from '../hooks/usePrinter';
import MenuSection from '../components/MenuSection';
import CartSidebar from '../components/CartSidebar';
import CartFooter from '../components/CartFooter';
import ReportsView from '../components/ReportsView';
import PrinterStatus from '../components/PrinterStatus';
import PrinterConnectionModal from '../components/PrinterConnectionModal';
import SuccessModal from '../components/SuccessModal';
import { printReceipt } from '../utils/receiptHelper';
import { storeBill, fetchReports } from '../api/billApi';

const LogoImage = require('../../assets/icon.png');

const BillingScreen = ({ onLogout, userPhone, shopId, shopName, token }) => {
    const { menuItems, loading, error, refreshMenu } = useMenu();
    const { cartItems, addToCart, removeFromCart, updateQty, clearCart, cartTotal, cartCount } = useCart();
    const {
        connectedPrinter,
        printers,
        pairedPrinters,
        isScanning,
        isConnecting,
        scanDevices,
        connectToPrinter,
        printText
    } = usePrinter();

    const [language, setLanguage] = useState('ta');
    const [viewMode, setViewMode] = useState('menu');
    const [printerModalVisible, setPrinterModalVisible] = useState(false);
    const [cartVisible, setCartVisible] = useState(false);

    // New Success State
    const [successVisible, setSuccessVisible] = useState(false);
    const [profileModalVisible, setProfileModalVisible] = useState(false);

    // Reports State
    const [reportData, setReportData] = useState(null);
    const [reportLoading, setReportLoading] = useState(false);

    useEffect(() => {
        if (viewMode === 'reports') {
            loadReport();
        }
    }, [viewMode]);

    const loadReport = async () => {
        console.log('[BillingScreen] Loading Report...');
        setReportLoading(true);
        const data = await fetchReports(shopId, token);
        console.log('[BillingScreen] Report Loaded:', data ? 'Success' : 'Failed');
        setReportData(data);
        setReportLoading(false);
    };

    const filteredItems = useMemo(() => {
        return menuItems;
    }, [menuItems]);

    const processBill = async (shouldPrint = true) => {
        try {
            // 1. Store to Cloud and get response data
            const resData = await storeBill(cartItems, cartTotal, 0, cartTotal, shopId, token);
            // Prioritize the sequential billNumber, fallback to ID if needed
            const billId = resData?.bill?.billNumber || resData?.bill?._id || resData?.bill?.id || null;

            // 2. Print if requested
            if (shouldPrint && connectedPrinter) {
                console.log("[Billing] Requesting print for:", shopName, "Bill No:", billId);
                await printReceipt(cartItems, cartTotal, shopName, billId);
            }

            // 3. Success Feedback
            setCartVisible(false);
            setSuccessVisible(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // 4. Auto Close & Clear
            setTimeout(() => {
                setSuccessVisible(false);
                clearCart();
            }, 2000);

        } catch (e) {
            console.error("Bill processing error:", e);
            Alert.alert("Process Failed", "Something went wrong. Please try again.");
        }
    };

    const handlePrintBill = async () => {
        if (!connectedPrinter) {
            Alert.alert(
                "Printer Not Connected",
                "Do you want to Save & Create Bill without a Printout?",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "Connect Printer", onPress: () => setPrinterModalVisible(true) },
                    {
                        text: "Yes, Save Only",
                        onPress: () => processBill(false),
                        style: "default"
                    },
                ]
            );
            return;
        }

        processBill(true);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={COLORS.headerBackground} barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    {/* Logo & Title */}
                    {/* Logo & Title */}
                    <TouchableOpacity onPress={() => setViewMode('menu')}>
                        <Image source={LogoImage} style={styles.logo} />
                    </TouchableOpacity>

                    <View style={{ marginLeft: 12 }}>
                        <TouchableOpacity
                            style={[
                                styles.switchBtn,
                                viewMode === 'reports' && styles.switchBtnActive,
                                { backgroundColor: viewMode === 'reports' ? COLORS.primary : '#ECEFF1' }
                            ]}
                            onPress={() => setViewMode(v => v === 'menu' ? 'reports' : 'menu')}
                        >
                            <Text style={[
                                styles.switchText,
                                viewMode === 'reports' && styles.switchTextActive,
                                { color: viewMode === 'reports' ? '#fff' : '#455A64' }
                            ]}>
                                Sales
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.headerRight}>
                    <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => {
                            if (viewMode === 'reports') {
                                loadReport();
                            } else {
                                scanDevices();
                                Alert.alert("Refreshing", "Scanning for printers...");
                            }
                        }}
                    >
                        <Text style={styles.iconText}>↻</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.langToggle}
                        onPress={() => setLanguage(l => l === 'ta' ? 'en' : 'ta')}
                    >
                        <Text style={styles.langText}>{language === 'ta' ? 'EN' : 'தமிழ்'}</Text>
                    </TouchableOpacity>

                    <PrinterStatus
                        connectedPrinter={connectedPrinter}
                        onPress={() => setPrinterModalVisible(true)}
                    />

                    <TouchableOpacity
                        style={styles.profileBtn}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setProfileModalVisible(true);
                        }}
                    >
                        <MaterialIcons name="account-circle" size={28} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Main Content */}
            <View style={styles.content}>
                {viewMode === 'menu' ? (
                    loading ? (
                        <View style={styles.center}>
                            <Image source={LogoImage} style={styles.loaderLogo} />
                            <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />
                        </View>
                    ) : error ? (
                        <View style={styles.center}>
                            <Text style={{ color: '#fff' }}>Error loading menu.</Text>
                            <TouchableOpacity onPress={refreshMenu} style={styles.retryBtn}>
                                <Text style={{ color: '#fff' }}>Retry</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <MenuSection
                            items={filteredItems}
                            language={language}
                            onItemPress={(item) => addToCart(item)}
                            onItemLongPress={(item) => { }}
                        />
                    )
                ) : (
                    <ReportsView
                        data={reportData}
                        loading={reportLoading}
                        onRetry={loadReport}
                    />
                )}
            </View>

            {/* Footer */}
            {viewMode === 'menu' && (
                <CartFooter
                    count={cartCount}
                    total={cartTotal}
                    onPress={() => setCartVisible(true)}
                />
            )}

            {/* Success Modal */}
            <SuccessModal visible={successVisible} />

            {/* Cart Modal */}
            <Modal
                animationType="slide"
                transparent={false}
                visible={cartVisible}
                onRequestClose={() => setCartVisible(false)}
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={() => setCartVisible(false)} style={styles.closeBtn}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>Your Bill</Text>
                        <View style={{ width: 50 }} />
                    </View>

                    <CartSidebar
                        items={cartItems}
                        language={language}
                        total={cartTotal}
                        onUpdateQty={updateQty}
                        onRemove={removeFromCart}
                        onClear={clearCart}
                        onPrint={handlePrintBill}
                        connectedPrinter={connectedPrinter}
                    />
                </SafeAreaView>
            </Modal>

            {/* Printer Modal */}
            <PrinterConnectionModal
                visible={printerModalVisible}
                onClose={() => setPrinterModalVisible(false)}
                printers={printers}
                pairedPrinters={pairedPrinters}
                isScanning={isScanning}
                isConnecting={isConnecting}
                onScan={scanDevices}
                onConnect={(addr, name) => connectToPrinter(addr, name)}
            />

            {/* Profile Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={profileModalVisible}
                onRequestClose={() => setProfileModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setProfileModalVisible(false)}
                >
                    <View style={styles.profileModal}>
                        <View style={styles.profileHeader}>
                            <MaterialIcons name="account-circle" size={60} color={COLORS.primary} />
                            <Text style={styles.profilePhone}>{userPhone}</Text>
                            <Text style={styles.profileStatus}>Active Session</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.logoutAction}
                            onPress={() => {
                                setProfileModalVisible(false);
                                onLogout();
                            }}
                        >
                            <MaterialIcons name="logout" size={20} color="#fff" />
                            <Text style={styles.logoutActionText}>Logout</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelAction}
                            onPress={() => setProfileModalVisible(false)}
                        >
                            <Text style={styles.cancelActionText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.primary,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    content: {
        flex: 1,
        backgroundColor: COLORS.background
    },
    header: {
        padding: 12,
        backgroundColor: COLORS.headerBackground,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        elevation: 4,
        zIndex: 10
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    logo: {
        width: 48,
        height: 48,
        borderRadius: 8,
        resizeMode: 'contain'
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    appTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ffffff',
        letterSpacing: 0.5,
    },
    viewSwitcher: {
        flexDirection: 'row',
        backgroundColor: '#f1f3f5',
        borderRadius: 20,
        padding: 2,
        marginLeft: 10
    },
    switchBtn: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 18,
    },
    switchBtnActive: {
        backgroundColor: COLORS.primary,
        elevation: 2
    },
    switchText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#636E72'
    },
    switchTextActive: {
        color: '#fff',
        fontWeight: 'bold'
    },
    iconBtn: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 6,
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center'
    },
    iconText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: -2
    },
    langToggle: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 6,
    },
    langText: {
        fontWeight: 'bold',
        fontSize: 14,
        color: '#fff'
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    loaderLogo: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
        marginBottom: 20
    },
    retryBtn: {
        marginTop: 10,
        backgroundColor: COLORS.primary,
        padding: 10,
        borderRadius: 5
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        backgroundColor: '#fff',
        elevation: 2
    },
    closeBtn: {
        padding: 8,
        backgroundColor: '#f5f5f5',
        borderRadius: 8
    },
    closeText: {
        color: '#333',
        fontSize: 14,
        fontWeight: 'bold'
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333'
    },
    logoutBtn: {
        width: 36,
        height: 36,
        backgroundColor: '#FF5252',
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 4,
        elevation: 2
    },
    logoutIcon: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: -1
    },
    profileBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 4
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    profileModal: {
        width: 280,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        elevation: 10
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 24
    },
    profilePhone: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2D3436',
        marginTop: 10
    },
    profileStatus: {
        fontSize: 12,
        color: '#636E72',
        marginTop: 2
    },
    logoutAction: {
        flexDirection: 'row',
        backgroundColor: '#FF5252',
        width: '100%',
        padding: 12,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10
    },
    logoutActionText: {
        color: '#fff',
        fontWeight: 'bold',
        marginLeft: 8,
        fontSize: 16
    },
    cancelAction: {
        width: '100%',
        padding: 12,
        alignItems: 'center'
    },
    cancelActionText: {
        color: '#636E72',
        fontWeight: '600'
    }
});

export default BillingScreen;
