import { NextRequest, NextResponse } from "next/server";
import { updateOrderStatus } from "@/lib/db/orders";

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ orderId: string }> }
) {
    // Note: Middleware already handles authentication
    try {
        const body = await request.json();
        const { status } = body;

        if (!status) {
            return NextResponse.json(
                { success: false, message: "Status is required" },
                { status: 400 }
            );
        }

        const { orderId } = await params;

        // Update order status in Supabase
        await updateOrderStatus(orderId, status);

        return NextResponse.json({
            success: true,
            message: "Status successfully updated"
        });
    } catch (error) {
        console.error("Error updating order status:", error);
        return NextResponse.json(
            { success: false, message: error instanceof Error ? error.message : "Failed to update status" },
            { status: 500 }
        );
    }
}
