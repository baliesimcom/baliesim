import { NextRequest, NextResponse } from "next/server";
import { getAllOrders, updateOrderStatus } from "@/lib/db/orders";

export async function GET(request: NextRequest) {
    // Note: Middleware already handles authentication
    try {
        const orders = await getAllOrders();
        return NextResponse.json({ success: true, orders });
    } catch (error: unknown) {
        console.error("Error fetching orders:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Failed to fetch orders" },
            { status: 500 }
        );
    }
}

export async function PATCH(req: NextRequest) {
    // Note: Middleware already handles authentication
    try {
        const body = await req.json();
        const { orderId, status } = body;

        if (!orderId || !status) {
            return NextResponse.json(
                { success: false, error: "Missing orderId or status" },
                { status: 400 }
            );
        }

        await updateOrderStatus(orderId, status);

        return NextResponse.json({ success: true, message: "Status updated" });
    } catch (error: unknown) {
        console.error("Error updating order status:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Failed to update status" },
            { status: 500 }
        );
    }
}
