
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, SafeAreaView, KeyboardAvoidingView, Platform, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { COLORS } from '../utils/theme';
import * as Haptics from 'expo-haptics';
import { login } from '../api/billApi';

const LogoImage = require('../../assets/icon.png');

const LoginScreen = ({ onLogin }) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (phoneNumber.length >= 10) {
            setLoading(true);
            try {
                const result = await login(phoneNumber);
                if (result.token) {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    onLogin(result);
                } else {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    Alert.alert("Login Failed", result.message || "Invalid phone number");
                }
            } catch (e) {
                Alert.alert("Error", "Something went wrong. Try again.");
            } finally {
                setLoading(false);
            }
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <View style={styles.content}>
                    <View style={styles.logoContainer}>
                        <Image source={LogoImage} style={styles.logo} />

                        <Text style={styles.subtitle}>10 Second Billing Solution</Text>

                    </View>

                    <View style={styles.form}>
                        <Text style={styles.label}>Phone Number</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter 10 digit number"
                            placeholderTextColor="#636E72"
                            keyboardType="phone-pad"
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            maxLength={10}
                        />

                        <TouchableOpacity
                            style={[styles.loginBtn, (phoneNumber.length < 10 || loading) && styles.loginBtnDisabled]}
                            onPress={handleLogin}
                            disabled={phoneNumber.length < 10 || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.loginText}>LOGIN</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Powered by Antigravity</Text>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 50,
    },
    logo: {
        width: 120,
        height: 120,
        borderRadius: 24,
        marginBottom: 20,
        resizeMode: 'contain'
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 5,
    },
    form: {
        width: '100%',
    },
    label: {
        color: '#fff',
        marginBottom: 10,
        fontSize: 16,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        color: '#2D3436',
        fontSize: 18,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        marginBottom: 20,
    },
    loginBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 4,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    loginBtnDisabled: {
        backgroundColor: '#455A64',
        shadowOpacity: 0,
        elevation: 0,
    },
    loginText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    footer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    footerText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
    },
});

export default LoginScreen;
