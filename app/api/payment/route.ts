import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { orderId, grossAmount, customerName, customerEmail, productName } = body;

        // Validate required fields
        if (!orderId || !grossAmount || !customerName || !customerEmail) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        const serverKey = process.env.MIDTRANS_SERVER_KEY;
        if (!serverKey) {
            return NextResponse.json(
                { error: "Midtrans server key not configured" },
                { status: 500 }
            );
        }

        // Prepare Midtrans Snap API payload
        const payload = {
            transaction_details: {
                order_id: orderId,
                gross_amount: grossAmount,
            },
            customer_details: {
                first_name: customerName,
                email: customerEmail,
            },
            item_details: [
                {
                    id: orderId,
                    price: grossAmount,
                    quantity: 1,
                    name: productName || "BadekShop Plan",
                },
            ],
            credit_card: {
                secure: true,
            },
            expiry: {
                unit: "minutes",
                duration: 30,
            },
        };

        // Call Midtrans Snap API
        const authString = Buffer.from(`${serverKey}:`).toString("base64");

        const response = await fetch(
            "https://app.sandbox.midtrans.com/snap/v1/transactions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    Authorization: `Basic ${authString}`,
                },
                body: JSON.stringify(payload),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Midtrans error:", data);
            return NextResponse.json(
                { error: data.error_messages?.[0] || "Payment creation failed" },
                { status: response.status }
            );
        }

        return NextResponse.json({
            token: data.token,
            redirect_url: data.redirect_url,
        });
    } catch (error) {
        console.error("Payment API error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
