// Database of phones that support eSIM
// Organized by manufacturer for easier lookup

export interface Phone {
    manufacturer: string;
    models: string[];
    note?: string;
}

export const phoneDatabase: Phone[] = [
    // iPhone
    {
        manufacturer: "iPhone",
        models: [
            "iPhone XS",
            "iPhone XS Max",
            "iPhone XR",
            "iPhone 11",
            "iPhone 11 Pro",
            "iPhone 11 Pro Max",
            "iPhone 12",
            "iPhone 12 Mini",
            "iPhone 12 Pro",
            "iPhone 12 Pro Max",
            "iPhone 13",
            "iPhone 13 Mini",
            "iPhone 13 Pro",
            "iPhone 13 Pro Max",
            "iPhone 14",
            "iPhone 14 Plus",
            "iPhone 14 Pro",
            "iPhone 14 Pro Max",
            "iPhone 15",
            "iPhone 15 Plus",
            "iPhone 15 Pro",
            "iPhone 15 Pro Max",
            "iPhone SE (2nd Gen)",
            "iPhone SE (3rd Gen)",
        ],
        note: "All iPhone from XS (2018) and later support eSIM",
    },

    // Samsung (merged S and Note series)
    {
        manufacturer: "Samsung",
        models: [
            "Galaxy S20",
            "Galaxy S20+",
            "Galaxy S20 Ultra",
            "Galaxy S20 5G",
            "Galaxy S21",
            "Galaxy S21+",
            "Galaxy S21 Ultra",
            "Galaxy S21 5G",
            "Galaxy S21 FE",
            "Galaxy S22",
            "Galaxy S22+",
            "Galaxy S22 Ultra",
            "Galaxy S23",
            "Galaxy S23+",
            "Galaxy S23 Ultra",
            "Galaxy S24",
            "Galaxy S24+",
            "Galaxy S24 Ultra",
            "Galaxy Note10",
            "Galaxy Note10+",
            "Galaxy Note10 5G",
            "Galaxy Note10 Lite",
            "Galaxy Note20",
            "Galaxy Note20 Ultra",
            "Galaxy Note20 5G",
        ],
        note: "Galaxy S20 (2019+) and Note10 (2019+) support eSIM",
    },

    // Google Pixel
    {
        manufacturer: "Google",
        models: [
            "Pixel 3",
            "Pixel 3 XL",
            "Pixel 3a",
            "Pixel 3a XL",
            "Pixel 4",
            "Pixel 4 XL",
            "Pixel 4a",
            "Pixel 4a 5G",
            "Pixel 5",
            "Pixel 5a",
            "Pixel 6",
            "Pixel 6 Pro",
            "Pixel 6a",
            "Pixel 7",
            "Pixel 7 Pro",
            "Pixel 7a",
            "Pixel 8",
            "Pixel 8 Pro",
            "Pixel 8a",
            "Pixel Fold",
        ],
        note: "Pixel 3 (2018+) supports eSIM",
    },

    // Huawei (merged P and Mate series)
    {
        manufacturer: "Huawei",
        models: [
            "P30 Pro",
            "P40",
            "P40 Pro",
            "P40 Pro+",
            "P40 5G",
            "P50",
            "P50 Pro",
            "P50E",
            "P50 Pocket",
            "P60",
            "P60 Pro",
            "Mate 30",
            "Mate 30 Pro",
            "Mate 30 Pro 5G",
            "Mate 40",
            "Mate 40 Pro",
            "Mate 40 Pro+",
            "Mate 40E",
            "Mate 40E 4G",
            "Mate 50",
            "Mate 50 Pro",
        ],
        note: "P40+ and Mate30 Pro (2019+) support eSIM (limited availability)",
    },

    // Xiaomi
    {
        manufacturer: "Xiaomi",
        models: [
            "Mi 9",
            "Mi 9 Pro",
            "Mi 9 SE",
            "Mi 9T",
            "Mi 9T Pro",
            "Mi 10",
            "Mi 10 Pro",
            "Mi 10 Ultra",
            "Mi 10T",
            "Mi 10T Pro",
            "Mi 11",
            "Mi 11 Pro",
            "Mi 11 Ultra",
            "Mi 11 Lite",
            "Mi 12",
            "Mi 12 Pro",
            "Mi 12S",
            "Mi 12S Ultra",
            "12 Pro",
            "13",
            "13 Pro",
            "13 Ultra",
            "14",
            "14 Pro",
        ],
        note: "Mi 9T (2019+) supports eSIM (China ROM only)",
    },

    // Oppo
    {
        manufacturer: "Oppo",
        models: [
            "Reno3",
            "Reno3 Pro",
            "Reno3 5G",
            "Reno4",
            "Reno4 Pro",
            "Reno4 5G",
            "Reno5",
            "Reno5 Pro",
            "Reno5 5G",
            "Reno5 Pro 5G",
            "Reno6",
            "Reno6 Pro",
            "Reno6 Pro+",
            "Reno7",
            "Reno7 Pro",
            "Reno8",
            "Reno8 Pro",
            "Reno9",
            "Reno9 Pro",
            "Find X3",
            "Find X3 Pro",
            "Find X5",
            "Find X5 Pro",
            "Find X6",
            "Find X6 Pro",
        ],
        note: "Reno3 (2019+) supports eSIM (China ROM only)",
    },

    // Vivo
    {
        manufacturer: "Vivo",
        models: [
            "V15 Pro",
            "V17",
            "V17 Pro",
            "V20",
            "V20 Pro",
            "V20 SE",
            "V21",
            "V21 5G",
            "V21e",
            "V23",
            "V23 Pro",
            "V23 5G",
            "X60",
            "X60 Pro",
            "X60 Pro+",
            "X70",
            "X70 Pro",
            "X70 Pro+",
            "X80",
            "X80 Pro",
            "X90",
            "X90 Pro",
        ],
        note: "V15 Pro (2018+) and X series (2021+) supports eSIM",
    },

    // OnePlus
    {
        manufacturer: "OnePlus",
        models: [
            "6T",
            "7",
            "7 Pro",
            "7T",
            "7T Pro",
            "7T Pro 5G",
            "8",
            "8 Pro",
            "8T",
            "9",
            "9 Pro",
            "9R",
            "9RT",
            "10",
            "10 Pro",
            "10R",
            "11",
            "11R",
            "12",
            "12R",
            "Open",
        ],
        note: "OnePlus 6T (2019+) supports eSIM",
    },

    // Realme
    {
        manufacturer: "Realme",
        models: [
            "7 Pro",
            "8",
            "8 Pro",
            "X3",
            "X3 SuperZoom",
            "X7 Max",
            "GT",
            "GT Neo",
            "GT 2",
            "GT Neo 2",
            "GT Neo 3",
            "GT Neo 3T",
            "9 Pro+",
            "10",
            "10 Pro",
            "11",
            "11 Pro",
            "11 Pro+",
            "12",
            "12 Pro",
            "12 Pro+",
        ],
        note: "Realme 7 Pro (2020+) and GT/X series supports eSIM",
    },

    // Asus Zenfone
    {
        manufacturer: "Asus",
        models: [
            "5Z",
            "6",
            "6Z",
            "7",
            "7 Pro",
            "8",
            "8 Flip",
            "9",
            "9 Pro",
            "10",
            "10 Pro",
            "10 Ultra",
        ],
        note: "Zenfone 5Z (2019+) supports eSIM",
    },

    // Sony Xperia
    {
        manufacturer: "Sony",
        models: [
            "Xperia 1",
            "Xperia 1 II",
            "Xperia 1 III",
            "Xperia 1 IV",
            "Xperia 1 V",
            "Xperia 5",
            "Xperia 5 II",
            "Xperia 5 III",
            "Xperia 5 IV",
            "Xperia 5 V",
            "Xperia 10",
            "Xperia 10 II",
            "Xperia 10 III",
            "Xperia 10 IV",
            "Xperia 10 V",
        ],
        note: "Xperia 1 II (2020+) supports eSIM",
    },

    // Nokia
    {
        manufacturer: "Nokia",
        models: [
            "G50 5G",
            "G60 5G",
            "G42 5G",
        ],
        note: "Nokia G50/G60/G42 5G supports eSIM",
    },

    // Motorola
    {
        manufacturer: "Motorola",
        models: [
            "Edge 20",
            "Edge 20 Pro",
            "Edge 20 Fusion",
            "Edge 30",
            "Edge 30 Pro",
            "Edge 30 Fusion",
            "Edge 30 Ultra",
            "Edge 40",
            "Edge 40 Pro",
            "Edge 40 Neo",
            "Edge Plus",
            "Razr 2022",
            "Razr 40",
            "Razr 40 Ultra",
        ],
        note: "Motorola Edge 20 (2021+) supports eSIM",
    },

    // Honor
    {
        manufacturer: "Honor",
        models: [
            "Magic3",
            "Magic3 Pro",
            "Magic3 Pro+",
            "Magic4",
            "Magic4 Pro",
            "Magic4 Ultimate",
            "70",
            "70 Pro",
            "70 Pro+",
        ],
        note: "Honor Magic3/4 (2021+) supports eSIM",
    },
];

// Helper function to check if phone supports eSIM
export function checkPhoneSupport(manufacturer: string, model: string): boolean {
    const manufacturerData = phoneDatabase.find(m => m.manufacturer.toLowerCase() === manufacturer.toLowerCase());

    if (!manufacturerData) {
        return false; // Unknown manufacturer
    }

    const normalizedModel = model.toLowerCase().replace(/[^a-z0-9]/g, "");

    return manufacturerData.models.some(phoneModel => {
        const normalizedPhoneModel = phoneModel.toLowerCase().replace(/[^a-z0-9]/g, "");
        return normalizedPhoneModel.includes(normalizedModel) || normalizedModel.includes(normalizedPhoneModel);
    });
}
