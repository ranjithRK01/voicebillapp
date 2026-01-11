
import { useState, useCallback, useMemo } from 'react';
// import { LayoutAnimation, UIManager, Platform } from 'react-native';

// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

export const useCart = () => {
    const [cartItems, setCartItems] = useState([]);

    const addToCart = useCallback((item, qty = 1) => {
        // LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setCartItems(prev => {
            const existing = prev.find(i => i._id === item._id);
            if (existing) {
                return prev.map(i => i._id === item._id ? { ...i, qty: i.qty + qty } : i);
            }
            return [{ ...item, qty }, ...prev];
        });
    }, []);

    const removeFromCart = useCallback((itemId) => {
        // LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setCartItems(prev => prev.filter(i => i._id !== itemId));
    }, []);

    const updateQty = useCallback((itemId, delta) => {
        // LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setCartItems(prev => {
            return prev.map(i => {
                if (i._id === itemId) {
                    const newQty = i.qty + delta;
                    return newQty > 0 ? { ...i, qty: newQty } : i;
                }
                return i;
            });
        });
    }, []);

    const clearCart = useCallback(() => {
        setCartItems([]);
    }, []);

    const cartTotal = useMemo(() => {
        return cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
    }, [cartItems]);

    const cartCount = useMemo(() => {
        return cartItems.reduce((count, item) => count + item.qty, 0);
    }, [cartItems]);

    return {
        cartItems,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        cartTotal,
        cartCount
    };
};
