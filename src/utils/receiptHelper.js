
import { BluetoothEscposPrinter } from '@vardrz/react-native-bluetooth-escpos-printer';

export const printReceipt = async (cartItems, total, shopName, billId) => {
    console.log("[Printer] Starting job...");
    console.log("[Printer] Shop Name:", shopName);
    console.log("[Printer] Bill ID:", billId);
    console.log("[Printer] Items to print:", cartItems.length);

    try {
        await BluetoothEscposPrinter.printerInit();
        await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.CENTER);

        // Shop Name Handling for Tamil
        // Many thermal printers don't support Tamil fonts natively.
        // We log the attempt and provide a phonetic fallback if needed.
        let displayShopName = shopName || "AI NUTO RESTAURANT";

        // Check if characters are Tamil (Unicode range 0B80–0BFF)
        const hasTamil = /[\u0B80-\u0BFF]/.test(displayShopName);

        if (hasTamil) {
            console.log("[Printer] Tamil characters detected. Trying UTF-8 encoding...");
            // Manual Phonetic Fallback for "கறிக்குழம்பு வாசம்" -> "Karikolambu Vasam"
            // If the printer still shows ???, we'll need to use an image/logo approach.
            if (displayShopName.includes("கறிக்குழம்பு வாசம்")) {
                displayShopName = "KARIKOLAMBU VASAM";
                console.log("[Printer] Using English Phonetic Fallback for Printer Compatibility");
            }
        }

        await BluetoothEscposPrinter.printText(`${displayShopName.toUpperCase()}\r\n`, {
            widthtimes: 1,
            heigthtimes: 1,
            fonttype: 1,
            encoding: 'UTF-8' // Some modern printers support this
        });

        await BluetoothEscposPrinter.printText("--------------------------------\r\n", {});
        console.log("[Printer] Printed Header & Shop Name:", displayShopName);

        await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.LEFT);

        // Bill ID and Date (Only Date, no time as requested)
        if (billId) {
            await BluetoothEscposPrinter.printText(`Bill No: ${billId}\r\n`, {});
        }

        const dateStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        await BluetoothEscposPrinter.printText(`Date: ${dateStr}\r\n`, {});
        await BluetoothEscposPrinter.printText("--------------------------------\r\n", {});
        console.log("[Printer] Printed Bill Info");

        // Columns: Item (20), Qty (6), Price (6)
        await BluetoothEscposPrinter.printColumn(
            [20, 6, 6],
            [BluetoothEscposPrinter.ALIGN.LEFT, BluetoothEscposPrinter.ALIGN.CENTER, BluetoothEscposPrinter.ALIGN.RIGHT],
            ["Item", "Qty", "Price"],
            {}
        );

        for (const item of cartItems) {
            const name = item.names?.en?.full || "Item";
            const qty = item.qty.toString();
            const price = (item.price * item.qty).toFixed(2);
            await BluetoothEscposPrinter.printColumn(
                [20, 6, 6],
                [BluetoothEscposPrinter.ALIGN.LEFT, BluetoothEscposPrinter.ALIGN.CENTER, BluetoothEscposPrinter.ALIGN.RIGHT],
                [name.substring(0, 19), qty, price],
                {}
            );
        }

        await BluetoothEscposPrinter.printText("--------------------------------\r\n", {});

        await BluetoothEscposPrinter.printColumn(
            [20, 12],
            [BluetoothEscposPrinter.ALIGN.LEFT, BluetoothEscposPrinter.ALIGN.RIGHT],
            ["Total", `Rs. ${total}.00`],
            {}
        );

        await BluetoothEscposPrinter.printerAlign(BluetoothEscposPrinter.ALIGN.CENTER);
        await BluetoothEscposPrinter.printText("\r\nThank you for dining with us!\r\n\r\n\r\n", {});
        console.log("[Printer] Job finished successfully");

    } catch (e) {
        console.error("Printing failed", e);
        throw e;
    }
};
