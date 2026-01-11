
import React, { memo, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, CATEGORY_COLORS } from '../utils/theme';

const ItemCard = ({ item, language, onPress, onLongPress }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const displayName = item.names?.[language]?.full || item.names?.en?.full || 'Unknown Item';
    const catConfig = CATEGORY_COLORS[item.categories?.[0]] || CATEGORY_COLORS.default;

    // Determine font size based on name length
    const nameFontSize = displayName.length > 15 ? 11 : 12;

    const handlePress = () => {
        // Feedback Animation
        Animated.sequence([
            Animated.timing(scaleAnim, { toValue: 0.92, duration: 50, useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true })
        ]).start();

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress(item);
    };

    const handleLongPress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onLongPress(item);
    };

    return (
        <Animated.View style={{ flex: 1, transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                style={[styles.card, { backgroundColor: '#fff', borderLeftColor: catConfig.primary }]}
                onPress={handlePress}
                onLongPress={handleLongPress}
                activeOpacity={0.8}
            >
                <View style={styles.content}>
                    <Text style={[styles.name, { fontSize: nameFontSize }]} numberOfLines={2}>
                        {displayName}
                    </Text>

                    <View style={styles.footer}>
                        <View style={[styles.priceTag, { backgroundColor: catConfig.light }]}>
                            <Text style={[styles.price, { color: catConfig.primary }]}>₹{item.price}</Text>
                        </View>
                        <View style={styles.plusIcon}>
                            <Text style={{ color: catConfig.primary, fontSize: 16, fontWeight: 'bold' }}>+</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        margin: 4,
        borderRadius: 12,
        padding: 10,
        minHeight: 85,
        borderLeftWidth: 4,
        backgroundColor: '#fff',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    content: {
        flex: 1,
        justifyContent: 'space-between'
    },
    name: {
        fontWeight: '700',
        color: '#263238',
        marginBottom: 8,
        lineHeight: 16
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 'auto'
    },
    priceTag: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    price: {
        fontSize: 14,
        fontWeight: '800',
    },
    plusIcon: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center'
    }
});

export default memo(ItemCard);
