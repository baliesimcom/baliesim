import { NextRequest, NextResponse } from "next/server";
import { getBannerConfig, updateBannerConfig, type BannerConfig } from "@/lib/db/config";

// GET - Get banner status (admin only)
// Note: Middleware already handles authentication
export async function GET(request: NextRequest) {
    try {
        const banner = await getBannerConfig();

        return NextResponse.json({
            success: true,
            banner
        });
    } catch (error) {
        console.error("Get banner error:", error);
        return NextResponse.json(
            { success: false, message: "An error occurred" },
            { status: 500 }
        );
    }
}

// PUT - Update banner status (admin only)
// Note: Middleware already handles authentication
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { active, code, label, description, discountPercent, endDate } = body;

        // Update banner config
        const config: BannerConfig = {
            active: active !== undefined ? Boolean(active) : true,
            code: code ? String(code) : "BALI2026",
            label: label ? String(label) : "Flash Sale",
            description: description ? String(description) : "Get amazing discounts on all our eSIM & SIM plans!",
            discountPercent: discountPercent !== undefined ? Number(discountPercent) : 5,
            endDate: endDate ? String(endDate) : "2026-03-01 23:59:59"
        };

        await updateBannerConfig(config);

        return NextResponse.json({
            success: true,
            message: "Banner successfully updated",
            banner: config
        });
    } catch (error) {
        console.error("Update banner error:", error);
        return NextResponse.json(
            { success: false, message: "An error occurred" },
            { status: 500 }
        );
    }
}
