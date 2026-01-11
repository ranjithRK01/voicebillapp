
import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../utils/theme';

const PrinterStatus = ({ connectedPrinter, onPress }) => {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            {/* Simple printer icon representation */}
            <Text style={[styles.icon, { color: connectedPrinter ? COLORS.success : '#B0BEC5' }]}>
                🖨️
            </Text>
            {/* Status Dot */}
            <View style={[styles.dot, { backgroundColor: connectedPrinter ? COLORS.success : COLORS.danger }]} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 5,
        backgroundColor: 'rgba(255,255,255,0.1)', // Transparent dark theme bg
        borderRadius: 8,
        paddingHorizontal: 8,
        marginLeft: 5
    },
    icon: {
        fontSize: 18,
        marginRight: 4
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        position: 'absolute',
        top: 6,
        right: 6,
        borderWidth: 1,
        borderColor: '#fff'
    }
});

export default PrinterStatus;
