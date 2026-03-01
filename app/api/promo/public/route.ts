import { NextResponse } from "next/server";
import { getAllPromos } from "@/lib/db/promos";

export async function GET() {
    try {
        const allPromos = await getAllPromos();

        // Filter for active promos only
        const activePromos = allPromos.filter(promo => {
            if (!promo.active) return false;
            if (promo.expires_at && new Date(promo.expires_at) < new Date()) return false;
            if (promo.max_uses !== null && promo.use_count >= promo.max_uses) return false;
            return true;
        });

        // Transform to match client interface
        const transformedPromos = activePromos.map(promo => ({
            code: promo.code,
            discount: promo.discount,
            expiresAt: promo.expires_at,
            active: promo.active,
            maxUses: promo.max_uses,
            useCount: promo.use_count,
            description: promo.description
        }));

        return NextResponse.json({ success: true, promos: transformedPromos });
    } catch (error: unknown) {
        console.error("Error fetching promo codes:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Failed to fetch promo codes" },
            { status: 500 }
        );
    }
}

// Validate promo code
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { code } = body;

        if (!code) {
            return NextResponse.json(
                { success: false, message: "Promo code is required" },
                { status: 400 }
            );
        }

        const allPromos = await getAllPromos();
        const promo = allPromos.find(p => p.code === code);

        if (!promo) {
            return NextResponse.json(
                { success: false, message: "Invalid promo code" },
                { status: 400 }
            );
        }

        if (!promo.active) {
            return NextResponse.json(
                { success: false, message: "Promo code is not active" },
                { status: 400 }
            );
        }

        if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
            return NextResponse.json(
                { success: false, message: "Promo code has expired" },
                { status: 400 }
            );
        }

        if (promo.max_uses !== null && promo.use_count >= promo.max_uses) {
            return NextResponse.json(
                { success: false, message: `Promo code has reached maximum uses (${promo.max_uses}x)` },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            message: `Discount ${promo.discount}% applied!`,
            discount: promo.discount
        });
    } catch (error: unknown) {
        console.error("Error validating promo code:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Failed to validate promo code" },
            { status: 500 }
        );
    }
}
