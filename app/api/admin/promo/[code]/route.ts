import { NextRequest, NextResponse } from "next/server";
import { updatePromo, deletePromo, type PromoCode } from "@/lib/db/promos";

// PUT - Update existing promo code (admin only)
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ code: string }> }
) {
    // Note: Middleware already handles authentication
    try {
        const { code: promoCode } = await params;
        const body = await request.json();
        const { discount, expiresAt, active, maxUses, description } = body;

        // Validate discount if provided
        if (discount !== undefined && (discount < 0 || discount > 100)) {
            return NextResponse.json(
                { success: false, message: "Diskon harus antara 0-100%" },
                { status: 400 }
            );
        }

        // Update promo code
        await updatePromo(promoCode, {
            discount: discount !== undefined ? Number(discount) : undefined,
            expires_at: expiresAt || undefined,
            active: active !== undefined ? Boolean(active) : undefined,
            max_uses: maxUses !== undefined ? (maxUses !== null ? Number(maxUses) : null) : undefined,
            description: description !== undefined ? String(description) : undefined
        });

        return NextResponse.json({
            success: true,
            message: "Kode promo berhasil diupdate"
        });
    } catch (error: unknown) {
        console.error("Update promo error:", error);
        return NextResponse.json(
            { success: false, message: error instanceof Error ? error.message : "Terjadi kesalahan" },
            { status: 500 }
        );
    }
}

// DELETE - Delete promo code (admin only) - Use query parameter to avoid URL encoding issues
export async function DELETE(request: NextRequest) {
    // Note: Middleware already handles authentication
    try {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get("code");

        if (!code) {
            return NextResponse.json(
                { success: false, message: "Kode promo diperlukan" },
                { status: 400 }
            );
        }

        await deletePromo(code);

        return NextResponse.json({
            success: true,
            message: "Kode promo berhasil dihapus"
        });
    } catch (error: unknown) {
        console.error("Delete promo error:", error);
        return NextResponse.json(
            { success: false, message: error instanceof Error ? error.message : "Terjadi kesalahan" },
            { status: 500 }
        );
    }
}
