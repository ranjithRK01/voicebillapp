
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Animated } from 'react-native';
import { COLORS } from '../utils/theme';

const SuccessModal = ({ visible }) => {
    if (!visible) return null;

    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
        >
            <View style={styles.overlay}>
                <View style={styles.card}>
                    {/* Simple CSS-based Checkmark */}
                    <View style={styles.iconCircle}>
                        <Text style={styles.checkIcon}>✓</Text>
                    </View>

                    <Text style={styles.title}>Bill Saved!</Text>
                    <Text style={styles.subtitle}>Printing in progress...</Text>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    card: {
        backgroundColor: '#fff',
        width: 250,
        padding: 30,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#E8F5E9', // Light Green
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 2,
        borderColor: COLORS.success
    },
    checkIcon: {
        fontSize: 40,
        color: COLORS.success,
        fontWeight: 'bold'
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2d3436',
        marginBottom: 8
    },
    subtitle: {
        fontSize: 14,
        color: '#636E72'
    }
});

export default SuccessModal;
