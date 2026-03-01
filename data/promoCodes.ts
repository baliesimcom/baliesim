export interface PromoCode {
    code: string;
    discount: number;
    expiresAt: Date | null;
    active: boolean;
    maxUses: number | null;
    description: string;
}

export const promoCodes: PromoCode[] = [
    {
        code: "BALI10",
        discount: 10,
        expiresAt: new Date("2026-03-31T23:59:59.000Z"),
        active: true,
        maxUses: 50,
        description: "Diskon 10% untuk pembelian pertama",
    },
    {
        code: "BALI15",
        discount: 15,
        expiresAt: new Date("2026-04-30T23:59:59.000Z"),
        active: true,
        maxUses: 30,
        description: "Diskon 15% untuk pembelian 5GB+",
    },
    {
        code: "WELCOME10",
        discount: 10,
        expiresAt: new Date("2026-06-30T23:59:59.000Z"),
        active: true,
        maxUses: 100,
        description: "Diskon 10% untuk semua paket (terbatas)",
    },
    {
        code: "SUMMER20",
        discount: 20,
        expiresAt: new Date("2026-12-31T23:59:59.000Z"),
        active: true,
        maxUses: 25,
        description: "Diskon 20% untuk pembelian lebih dari 500K",
    }
];

export function getActivePromoCodes(): PromoCode[] {
    const now = new Date();
    return promoCodes.filter(code => {
        if (!code.active) return false;
        if (code.expiresAt && code.expiresAt < now) return false;
        if (code.maxUses !== null && code.maxUses >= code.maxUses) return false;
        return true;
    });
}

export function validatePromoCode(code: string): { success: boolean; message: string; discount?: number } {
    const promoCode = promoCodes.find(c => c.code === code);

    if (!promoCode) {
        return { success: false, message: "Kode promo tidak valid" };
    }

    if (!promoCode.active) {
        return { success: false, message: "Kode promo sudah tidak aktif" };
    }

    if (promoCode.expiresAt && promoCode.expiresAt < new Date()) {
        return { success: false, message: "Kode promo sudah kadaluarsa" };
    }

    if (promoCode.maxUses !== null && promoCode.maxUses >= promoCode.maxUses) {
        return { success: false, message: `Kode promo sudah mencapai penggunaan maksimal (${promoCode.maxUses}x)` };
    }

    return { success: true, message: `Diskon ${promoCode.discount}% berhasil!`, discount: promoCode.discount };
}

export function calculateDiscount(originalPrice: number, promoCodeStr: string | null): number {
    if (!promoCodeStr) return originalPrice;

    const promoCode = promoCodes.find(c => c.code === promoCodeStr);
    if (!promoCode) return originalPrice;

    const discountAmount = originalPrice * (promoCode.discount / 100);
    return Math.max(0, originalPrice - discountAmount);
}

export function getPromoCodeDetails(code: string): PromoCode | undefined {
    return promoCodes.find(c => c.code === code);
}
