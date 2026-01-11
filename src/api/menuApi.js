
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://ai-nuto.vercel.app/api/menu?category=dinner';
const CACHE_KEY = 'MENU_CACHE';

export const fetchMenu = async () => {
    try {
        const response = await fetch(API_URL);
        const json = await response.json();

        if (json.success) {
            // Cache the successful response
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(json));
            return json.items;
        } else {
            throw new Error('API returned unsuccessful response');
        }
    } catch (error) {
        console.warn('Network request failed, falling back to cache', error);
        // Fallback to cache
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
            const json = JSON.parse(cached);
            return json.items;
        }
        throw error;
    }
};
