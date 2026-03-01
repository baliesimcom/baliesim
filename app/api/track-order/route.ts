import { NextRequest, NextResponse } from "next/server";
import { getAllOrders } from "@/lib/googleSheets";

export async function POST(req: NextRequest) {
    try {
        const { orderId } = await req.json();

        if (!orderId) {
            return NextResponse.json(
                { success: false, error: "Order ID is required" },
                { status: 400 }
            );
        }

        // Get all orders and find the matching one
        const orders = await getAllOrders();
        const order = orders.find((o) => o.orderId.toUpperCase() === orderId.toUpperCase());

        if (!order) {
            return NextResponse.json(
                { success: false, error: "Order not found" },
                { status: 404 }
            );
        }

        // Format date for display
        const formatDate = (dateStr: string) => {
            try {
                const date = new Date(dateStr);
                return date.toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Asia/Makassar",
                });
            } catch {
                return dateStr;
            }
        };

        return NextResponse.json({
            success: true,
            order: {
                ...order,
                date: formatDate(order.date),
            },
        });
    } catch (error: unknown) {
        console.error("Track order error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to track order" },
            { status: 500 }
        );
    }
}
