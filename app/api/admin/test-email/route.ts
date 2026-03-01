import { NextRequest, NextResponse } from "next/server";
import { sendOrderConfirmation } from "@/lib/email";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { toEmail, testMode = false } = body;

        if (!toEmail) {
            return NextResponse.json(
                { success: false, message: "Email address is required" },
                { status: 400 }
            );
        }

        // Test data for email
        const testOrderData = {
            orderId: "TEST-" + Date.now(),
            customerName: "Test Customer",
            customerEmail: toEmail,
            packageName: "3GB eSIM Plan",
            totalPaid: 150000,
            arrivalDate: new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric"
            }),
            imei: "359932123456789",
            qrCodeBuffer: Buffer.from(
                "iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAYAAAAeP4ixAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAABnSURBVHgB7dChDcAgDMCw2Z/9P3Y0M2jRw4YIq6QgjG8+VfE1I4QhG8t5J4iEJ5L0k8IhKeS9JPCIRnkjSX4hE8p6QvEYin5H0i8IQnZL0g8IhKeS9JPCIRnkjSX4hE8p6QvEYin5H0i8IQnZL0g8IhKeS9JPCIRnkjSX4hE8p6QvEYin5H0i8IQnZL0g8IhKeS9JPCIRnkjSX4hE8p6QvEYin5H0i8IQnZL0g8IhKeS9JP+ABE9B+LwI5b5QAAAABJRU5ErkJggg==",
                "base64"
            ),
            isEsim: true
        };

        const result = await sendOrderConfirmation(testOrderData);

        if (result) {
            return NextResponse.json({
                success: true,
                message: "Test email sent successfully!",
                orderId: testOrderData.orderId
            });
        } else {
            return NextResponse.json(
                { success: false, message: "Failed to send test email. Check server logs for details." },
                { status: 500 }
            );
        }
    } catch (error: unknown) {
        console.error("Test email error:", error);
        return NextResponse.json(
            { success: false, message: error instanceof Error ? error.message : "An error occurred" },
            { status: 500 }
        );
    }
}
