
import { useState, useEffect, useCallback } from 'react';
import { fetchMenu } from '../api/menuApi';

export const useMenu = () => {
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadMenu = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const items = await fetchMenu();
            setMenuItems(items);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMenu();
    }, [loadMenu]);

    return {
        menuItems,
        loading,
        error,
        refreshMenu: loadMenu
    };
};
