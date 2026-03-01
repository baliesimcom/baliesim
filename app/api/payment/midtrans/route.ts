import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  console.log("=== MIDTRANS API STARTED ===");
  console.log("Time:", new Date().toISOString());

  try {
    const body = await req.json();
    console.log("Request body:", JSON.stringify(body, null, 2));

    const { orderId, amount, packageName, customerName, customerEmail, customerPhone, packageId, useMock } = body as {
        orderId?: string;
        amount?: string | number;
        packageName?: string;
        customerName?: string;
        customerEmail?: string;
        customerPhone?: string;
        packageId?: string;
        useMock?: boolean;
    };

    // Check for mock mode
    if (useMock === true) {
      console.log("MOCK MODE - No real API call");
      const mockToken = `MOCK-${Date.now()}`;
      const mockResponse = {
        status_code: "200",
        transaction_status: "pending",
        token_id: mockToken,
        redirect_url: `https://app.sandbox.midtrans.com/snap/v3/pay?token=${mockToken}`,
        actions: [{
            name: "qris",
            method: "GET",
            url: `https://app.sandbox.midtrans.com/snap/v3/pay?token=${mockToken}`
          }]
      };

      return NextResponse.json({
        success: true,
        redirectUrl: mockResponse.redirect_url,
        token: mockToken,
        orderId,
        midtransResponse: mockResponse,
        mock: true
      });
    }

    console.log("✅ Using REAL Midtrans API mode");

    // Validate required fields
    if (!orderId || !amount || !customerName || !customerEmail) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get environment variables
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;

    if (!serverKey || !clientKey) {
      return NextResponse.json(
        { success: false, error: "Midtrans credentials not configured in .env.local" },
        { status: 500 }
      );
    }

    // Prepare customer details
    const nameParts = customerName.trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    // Check for placeholder credentials
    const isPlaceholder = serverKey.includes("PASTE_") || clientKey.includes("PASTE_");
    if (isPlaceholder) {
      return NextResponse.json(
        {
          success: false,
          error: "Please configure your Midtrans credentials in .env.local",
          details: "Remove PASTE_ prefix and add your real credentials from Midtrans dashboard"
        },
        { status: 400 }
      );
    }

    // Build Midtrans request (REAL MODE)
    // Request is built inline below

    // Determine API URL (using Snap API, not QRIS API)
    const isProduction = process.env.MIDTRANS_ENVIRONMENT === "production";
    const apiBaseUrl = isProduction ? "https://app.midtrans.com/snap/v1" : "https://app.sandbox.midtrans.com/snap/v1";

    console.log("API URL:", apiBaseUrl);

    // Make API call with Basic Auth (only server key needed for Snap API)
    const authString = Buffer.from(`${serverKey}:`).toString("base64");

    try {
      console.log("Calling Midtrans Snap API...");
      const response = await fetch(`${apiBaseUrl}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Basic ${authString}`,
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: orderId,
            gross_amount: Number(amount),
          },
          credit_card: {
            secure: true,
          },
          customer_details: {
            first_name: firstName,
            last_name: lastName,
            email: customerEmail,
            phone: customerPhone || "",
          },
          item_details: [{
            id: packageId || "default-pkg",
            name: packageName || "Test Package",
            price: Number(amount),
            quantity: 1,
          }],
        }),
      });

      console.log("Response status:", response.status);
      console.log("Response OK:", response.ok);

      if (!response.ok) {
        const text = await response.text();
        console.error("Error response:", text);
        return NextResponse.json(
          {
            success: false,
            error: "Midtrans API error",
            details: text
          },
          { status: response.status }
        );
      }

      const responseData = await response.json();
      console.log("Midtrans response:", JSON.stringify(responseData, null, 2));

      // Snap API returns token and redirect_url directly
      const token = responseData.token;
      const redirectUrl = responseData.redirect_url;

      if (!token) {
        throw new Error("No token received from Midtrans");
      }

      console.log("Redirect URL:", redirectUrl);
      console.log("Token:", token);

      return NextResponse.json({
        success: true,
        redirectUrl,
        token,
        orderId,
        midtransResponse: responseData
      });
    } catch (error) {
      console.error("=== UNHANDLED ERROR ===");
      console.error("Error:", error);
      return NextResponse.json(
        { success: false, error: "Internal server error" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("=== TOP LEVEL ERROR ===");
    console.error("Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
