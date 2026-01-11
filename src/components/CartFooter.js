
import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../utils/theme';

const CartFooter = ({ count, total, onPress }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (count > 0) {
            Animated.sequence([
                Animated.timing(scaleAnim, { toValue: 1.2, duration: 100, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true })
            ]).start();
        }
    }, [count]);

    if (count === 0) return null;

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity style={styles.container} onPress={onPress}>
                <View style={styles.infoSection}>
                    <Animated.View style={[styles.badge, { transform: [{ scale: scaleAnim }] }]}>
                        <Text style={styles.countText}>{count}</Text>
                    </Animated.View>
                </View>

                <View style={styles.actionSection}>
                    <Text style={styles.viewBillText}>VIEW BILL</Text>
                    <Text style={styles.arrow}> › </Text>
                </View>

                <View style={styles.totalSection}>
                    <Text style={styles.totalText}>₹{total}</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        bottom: 50,
        left: 20,
        right: 20,
        alignItems: 'center',
        justifyContent: 'center'
    },
    container: {
        backgroundColor: '#2ecc71', // Strong Green
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 50,
        width: '100%',
        maxWidth: 500,
        elevation: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        borderWidth: 1,
        borderColor: '#27ae60'
    },
    infoSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1
    },
    badge: {
        backgroundColor: '#fff',
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8
    },
    countText: {
        color: '#2ecc71',
        fontWeight: 'bold',
        fontSize: 16
    },
    actionSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1
    },
    viewBillText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(0,0,0,0.1)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 1
    },
    arrow: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: -3
    },
    totalSection: {
        flex: 1,
        alignItems: 'flex-end'
    },
    totalText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold'
    }
});

export default CartFooter;
