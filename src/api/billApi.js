
import { Alert } from 'react-native';


const BASE_URL = 'https://ai-nuto.vercel.app';

const RETRY_COUNT = 3;
const RETRY_DELAY = 1000;

/**
 * Handle user signin
 */
export const login = async (phonenumber) => {
    try {
        const response = await fetch(`${BASE_URL}/api/auth/signin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ phonenumber })
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('[BillAPI] Login Error:', error);
        return { success: false, message: error.message };
    }
};

/**
 * Store a bill to the cloud
 */
export const storeBill = async (cartItems, subtotal, tax, total, shopId, token) => {
    const payload = {
        shopId: shopId,
        items: cartItems.map(item => ({
            menuItem: item._id,
            itemName: item.names?.ta?.full || item.names?.en?.full || "Unknown",
            quantity: item.qty,
            unitPrice: item.price,
            totalPrice: item.price * item.qty
        })),
        subtotal: subtotal,
        tax: tax,
        total: total
    };

    for (let attempt = 1; attempt <= RETRY_COUNT; attempt++) {
        try {
            const response = await fetch(`${BASE_URL}/api/bill/bills`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (data.success) return data;

        } catch (error) {
            console.error(`[BillAPI] Store Bill Error (Attempt ${attempt}):`, error);
        }

        if (attempt < RETRY_COUNT) {
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
        }
    }
    return null;
};

/**
 * Fetch all reports for a shop
 */
export const fetchReports = async (shopId, token) => {
    try {
        const url = `${BASE_URL}/api/bill/reports?shopId=${shopId}`;
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('[BillAPI] Fetch Reports Error:', error);
        return { success: false, error: error.message };
    }
};
