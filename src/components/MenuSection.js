
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import ItemCard from './ItemCard';
import { COLORS, CATEGORY_COLORS } from '../utils/theme';

const MenuSectionGrid = ({ items, language, onItemPress, onItemLongPress }) => {
    const processedData = useMemo(() => {
        const grouped = {};
        items.forEach(item => {
            const cat = item.categories?.[0] || 'Others';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push(item);
        });

        const flatData = [];
        Object.keys(grouped).forEach((cat, catIndex) => {
            // Header
            flatData.push({
                type: 'header',
                title: cat,
                id: `header_${cat}_${catIndex}` // Unique ID
            });

            const catItems = grouped[cat];
            for (let i = 0; i < catItems.length; i += 3) {
                flatData.push({
                    type: 'row',
                    items: [catItems[i], catItems[i + 1], catItems[i + 2]].filter(Boolean),
                    id: `row_${cat}_${i}` // Unique ID
                });
            }
        });
        return flatData;
    }, [items]);

    const renderItem = ({ item }) => {
        if (item.type === 'header') {
            const catConfig = CATEGORY_COLORS[item.title] || CATEGORY_COLORS.default;
            return (
                <View style={[styles.headerContainer, { backgroundColor: catConfig.primary }]}>
                    <Text style={styles.headerText}>{item.title}</Text>
                </View>
            );
        }

        return (
            <View style={styles.row}>
                {item.items.map(subItem => (
                    <ItemCard
                        key={subItem._id}
                        item={subItem}
                        language={language}
                        onPress={onItemPress}
                        onLongPress={onItemLongPress}
                    />
                ))}
                {/* Spacers for alignment to keep left-aligned Grid */}
                {item.items.length < 3 && [...Array(3 - item.items.length)].map((_, i) =>
                    <View key={`spacer_${i}`} style={{ flex: 1, margin: 2 }} />
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={processedData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                extraData={language}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                removeClippedSubviews={true} // Performance
                initialNumToRender={10}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    headerContainer: {
        paddingVertical: 6,
        paddingHorizontal: 15,
        marginHorizontal: 8,
        marginTop: 15,
        marginBottom: 8,
        borderRadius: 20, // Capsule shape
        alignSelf: 'center', // Centered headers look cleaner in grids
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 1 },
        shadowRadius: 2,
    },
    headerText: {
        color: COLORS.white,
        fontWeight: '800',
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    row: {
        flexDirection: 'row',
        paddingHorizontal: 4,
    }
});

export default MenuSectionGrid;
