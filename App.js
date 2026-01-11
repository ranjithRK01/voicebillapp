
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BillingScreen from './src/screens/BillingScreen';
import LoginScreen from './src/screens/LoginScreen';

export default function App() {
  const [authData, setAuthData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const shopId = await AsyncStorage.getItem('shop_id');
      const shopName = await AsyncStorage.getItem('shop_name');
      const phone = await AsyncStorage.getItem('user_phone');

      if (token && shopId) {
        setAuthData({ token, shopId, shopName, phone });
      }
    } catch (e) {
      console.error('Failed to load login status');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (data) => {
    try {
      await AsyncStorage.setItem('auth_token', data.token);
      await AsyncStorage.setItem('shop_id', data.user.shopId);
      await AsyncStorage.setItem('shop_name', data.user.shopName || '');
      await AsyncStorage.setItem('user_phone', data.user.phonenumber);

      setAuthData({
        token: data.token,
        shopId: data.user.shopId,
        shopName: data.user.shopName,
        phone: data.user.phonenumber
      });
    } catch (e) {
      console.error('Failed to save login');
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['auth_token', 'shop_id', 'shop_name', 'user_phone']);
      setAuthData(null);
    } catch (e) {
      console.error('Failed to logout');
    }
  };

  if (loading) return null;

  return authData ? (
    <BillingScreen
      onLogout={handleLogout}
      userPhone={authData.phone}
      shopId={authData.shopId}
      shopName={authData.shopName}
      token={authData.token}
    />
  ) : (
    <LoginScreen onLogin={handleLogin} />
  );
}
