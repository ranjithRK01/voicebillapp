
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { COLORS } from '../utils/theme';
import { MaterialIcons } from '@expo/vector-icons';

const LogoImage = require('../../assets/icon.png');

const PERIODS = [
    { id: 'today', label: 'Today' },
    { id: 'yesterday', label: 'Yesterday' },
    { id: 'lastWeek', label: 'Week' },
    { id: 'lastMonth', label: 'Month' },
    { id: 'allTime', label: 'Overall' }
];

const ReportsView = ({ data, loading, onRetry }) => {
    const [activePeriod, setActivePeriod] = useState('today');

    if (loading) {
        return (
            <View style={styles.center}>
                <Image source={LogoImage} style={styles.loaderLogo} />
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Analyzing Sales...</Text>
            </View>
        );
    }

    if (!data || !data.success || !data.reports) {
        return (
            <View style={styles.center}>
                <MaterialIcons name="error-outline" size={60} color="#FF5252" />
                <Text style={styles.errorText}>Report Unavailable</Text>
                <TouchableOpacity onPress={onRetry} style={styles.retryBtn}>
                    <Text style={styles.retryText}>REFRESH</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const report = data.reports[activePeriod] || { totals: {}, topItems: [] };
    const { totals, topItems } = report;

    return (
        <View style={styles.container}>
            {/* Tab Bar */}
            <View style={styles.tabContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
                    {PERIODS.map((period) => (
                        <TouchableOpacity
                            key={period.id}
                            style={[styles.tab, activePeriod === period.id && styles.activeTab]}
                            onPress={() => setActivePeriod(period.id)}
                        >
                            <Text style={[styles.tabText, activePeriod === period.id && styles.activeTabText]}>
                                {period.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Revenue</Text>
                        <Text style={styles.statValue}>₹{Math.round(totals.totalSales || 0)}</Text>
                        <MaterialIcons name="trending-up" size={20} color={COLORS.primary} style={styles.statIcon} />
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Bills</Text>
                        <Text style={styles.statValue}>{totals.billCount || 0}</Text>
                        <MaterialIcons name="receipt" size={20} color={COLORS.primary} style={styles.statIcon} />
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Avg Bill</Text>
                        <Text style={styles.statValue}>₹{Math.round(totals.avgBill || 0)}</Text>
                        <MaterialIcons name="analytics" size={20} color={COLORS.primary} style={styles.statIcon} />
                    </View>
                </View>

                {/* Top Items Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>🏆 Top Performing Items</Text>
                    </View>

                    {topItems && topItems.length > 0 ? (
                        topItems.map((item, index) => (
                            <View key={index} style={styles.itemRow}>
                                <View style={styles.itemRank}>
                                    <Text style={styles.rankText}>{index + 1}</Text>
                                </View>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemName} numberOfLines={1}>{item.itemName}</Text>
                                    <View style={styles.itemMeta}>
                                        <Text style={styles.itemQty}>{item.quantity} units</Text>
                                        <Text style={styles.itemDot}>•</Text>
                                        <Text style={styles.itemRevenue}>₹{item.revenue}</Text>
                                    </View>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyItems}>
                            <Text style={styles.emptyText}>No sales data for this period</Text>
                        </View>
                    )}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    tabContainer: {
        backgroundColor: COLORS.headerBackground,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    tabScroll: {
        paddingHorizontal: 16,
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    activeTab: {
        backgroundColor: COLORS.primary,
    },
    tabText: {
        color: '#B0BEC5',
        fontWeight: 'bold',
        fontSize: 13,
    },
    activeTabText: {
        color: '#fff',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    statBox: {
        width: '31%',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        position: 'relative',
    },
    statLabel: {
        fontSize: 11,
        color: '#636E72',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D3436',
        marginTop: 4,
    },
    statIcon: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        opacity: 0.2,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
    },
    sectionHeader: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D3436',
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#F8F9FA',
        padding: 12,
        borderRadius: 12,
    },
    itemRank: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: COLORS.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    rankText: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#2D3436',
    },
    itemMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    itemQty: {
        fontSize: 12,
        color: '#636E72',
    },
    itemRevenue: {
        fontSize: 12,
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    itemDot: {
        marginHorizontal: 6,
        color: '#B0BEC5',
        fontSize: 10,
    },
    emptyItems: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    emptyText: {
        color: '#B0BEC5',
        fontSize: 14,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
    },
    loaderLogo: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
        marginBottom: 20,
    },
    loadingText: {
        color: '#636E72',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 10,
    },
    errorText: {
        color: '#2D3436',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 16,
    },
    retryBtn: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: COLORS.primary,
        borderRadius: 24,
        elevation: 2,
    },
    retryText: {
        color: '#fff',
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});

export default ReportsView;
