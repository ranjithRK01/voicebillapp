
import React from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../utils/theme';

const CartItem = ({ item, language, onUpdateQty, onRemove, index }) => {
    const displayName = item.names?.[language]?.full || item.names?.en?.full;

    return (
        <View style={styles.itemContainer}>
            <View style={styles.rankContainer}>
                <Text style={styles.rankText}>{index + 1}</Text>
            </View>

            <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{displayName}</Text>
                <Text style={styles.itemPerPrice}>₹{item.price} each</Text>
            </View>

            <View style={styles.qtyRow}>
                <TouchableOpacity
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        if (item.qty === 1) onRemove(item._id);
                        else onUpdateQty(item._id, -1);
                    }}
                    style={[styles.qtyBtn, { backgroundColor: '#FFCCBC' }]}
                >
                    <Text style={[styles.qtyBtnText, { color: '#bf360c' }]}>-</Text>
                </TouchableOpacity>

                <Text style={styles.qtyText}>{item.qty}</Text>

                <TouchableOpacity
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        onUpdateQty(item._id, 1);
                    }}
                    style={[styles.qtyBtn, { backgroundColor: COLORS.primary }]}
                >
                    <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.priceColumn}>
                <Text style={styles.totalPrice}>₹{item.price * item.qty}</Text>
                <TouchableOpacity onPress={() => onRemove(item._id)}>
                    <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const CartSidebar = ({
    items,
    language,
    total,
    onUpdateQty,
    onRemove,
    onClear,
    onPrint,
    connectedPrinter
}) => {

    const handlePrint = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onPrint();
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.headerTitle}>Order Details</Text>
                    <View style={styles.countBadge}>
                        <Text style={styles.countText}>{items.length} items</Text>
                    </View>
                </View>
                {items.length > 0 &&
                    <TouchableOpacity onPress={onClear} style={styles.clearBtn}>
                        <Text style={styles.clearText}>Clear</Text>
                    </TouchableOpacity>
                }
            </View>

            <FlatList
                data={items}
                keyExtractor={item => item._id}
                renderItem={({ item, index }) => (
                    <CartItem
                        item={item}
                        index={index}
                        language={language}
                        onUpdateQty={onUpdateQty}
                        onRemove={onRemove}
                    />
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Cart is empty</Text>
                    </View>
                }
                // Increased footer space to ensure last item is visible above absolute/fixed footer
                ListFooterComponent={<View style={{ height: 150 }} />}
            />

            <View style={styles.footer}>
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Grand Total</Text>
                    <Text style={styles.totalValue}>₹{total}</Text>
                </View>

                <TouchableOpacity
                    style={[styles.checkoutBtn, items.length === 0 && styles.checkoutBtnDisabled]}
                    onPress={handlePrint}
                    disabled={items.length === 0}
                >
                    <Text style={styles.checkoutText}>
                        BILL
                    </Text>
                    {!connectedPrinter && <Text style={styles.connStatus}>(Connect)</Text>}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff'
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    countBadge: {
        marginLeft: 10,
        backgroundColor: '#e0f2f1',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4
    },
    countText: {
        fontSize: 12,
        color: '#00695c'
    },
    clearBtn: {
        backgroundColor: '#FFEBEE',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 4
    },
    clearText: {
        color: COLORS.danger,
        fontSize: 12,
        fontWeight: 'bold'
    },
    listContent: {
        padding: 10,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        elevation: 1
    },
    rankContainer: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#eee',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8
    },
    rankText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#666'
    },
    itemInfo: {
        flex: 1,
        marginRight: 10,
    },
    itemName: {
        fontSize: 15,
        color: COLORS.textDark,
        fontWeight: '600',
        marginBottom: 2
    },
    itemPerPrice: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 10,
        backgroundColor: '#fafafa',
        borderRadius: 20,
        padding: 4
    },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: -3
    },
    qtyText: {
        width: 24,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: 'bold'
    },
    priceColumn: {
        alignItems: 'flex-end',
        minWidth: 50
    },
    totalPrice: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#333'
    },
    removeText: {
        fontSize: 10,
        color: COLORS.danger,
        marginTop: 4
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingBottom: 90, // Increased bottom padding safe zone for edge-to-edge
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    totalLabel: {
        fontSize: 16,
        color: '#666'
    },
    totalValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333'
    },
    checkoutBtn: {
        backgroundColor: COLORS.primary, // Orange as requested
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        flexDirection: 'row',
        gap: 5
    },
    checkoutBtnDisabled: {
        backgroundColor: '#ccc'
    },
    checkoutText: {
        color: '#fff',
        fontSize: 20, // Larger text
        fontWeight: 'bold',
        letterSpacing: 1
    },
    connStatus: {
        color: '#fff', // White to match text on colored button
        fontSize: 12,
        opacity: 0.8
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center'
    },
    emptyText: {
        color: COLORS.textLight,
        fontStyle: 'italic'
    }
});

export default CartSidebar;
