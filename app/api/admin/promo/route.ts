import { NextRequest, NextResponse } from "next/server";
import { getAllPromos, addPromo, validatePromoCode, type PromoCode } from "@/lib/db/promos";

// GET - Fetch all promo codes (admin only)
export async function GET() {
    // Note: Middleware already handles authentication
    try {
        const promos = await getAllPromos();
        return NextResponse.json({ success: true, promos });
    } catch (error: unknown) {
        console.error("Error fetching promos:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Failed to fetch promos" },
            { status: 500 }
        );
    }
}

// POST - Add new promo code (admin only)
export async function POST(request: NextRequest) {
    // Note: Middleware already handles authentication
    try {
        const body = await request.json();
        const { code, discount, expiresAt, active, maxUses, description } = body;

        // Validate input
        if (!code || !description || discount === undefined) {
            return NextResponse.json(
                { success: false, message: "Data tidak lengkap" },
                { status: 400 }
            );
        }

        if (discount < 0 || discount > 100) {
            return NextResponse.json(
                { success: false, message: "Diskon harus antara 0-100%" },
                { status: 400 }
            );
        }

        // Check if code already exists
        const promos = await getAllPromos();
        if (promos.find(p => p.code === code)) {
            return NextResponse.json(
                { success: false, message: "Kode promo sudah ada" },
                { status: 409 }
            );
        }

        // Add new promo code
        const newPromo = await addPromo({
            code: code.toUpperCase(),
            discount: Number(discount),
            expires_at: expiresAt || null,
            active: active !== undefined ? Boolean(active) : true,
            max_uses: maxUses !== null ? Number(maxUses) : null,
            use_count: 0,
            description: String(description)
        });

        return NextResponse.json({
            success: true,
            message: "Kode promo berhasil ditambahkan",
            promo: {
                ...newPromo,
                expires_at: newPromo.expires_at ? newPromo.expires_at : null
            }
        });
    } catch (error: unknown) {
        console.error("Add promo error:", error);
        return NextResponse.json(
            { success: false, message: error instanceof Error ? error.message : "Terjadi kesalahan" },
            { status: 500 }
        );
    }
}
