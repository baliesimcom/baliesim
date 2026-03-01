import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { sendOrderConfirmation } from "@/lib/email";
import QRCode from "qrcode";
import { checkRateLimit, getClientIP } from "@/lib/rateLimiter";
import {
    isValidEmail,
    isValidPhone,
    isValidIMEI,
    isValidFlightNumber,
    isValidName,
    isValidImageType,
    isValidFileSize,
    sanitizeString,
    VALIDATION_ERRORS
} from "@/lib/validation";

// Cloudinary configuration (server-side only - NOT exposed to browser)
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "baliesim";
const CLOUD_API_KEY = process.env.CLOUDINARY_API_KEY || "";
const CLOUD_API_SECRET = process.env.CLOUDINARY_API_SECRET || "";

// Configure Cloudinary
cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: CLOUD_API_KEY,
    api_secret: CLOUD_API_SECRET,
});

export async function POST(request: Request) {
    try {
        // Rate limiting check (10 orders per 10 minutes per IP - increased for testing)
        const clientIP = getClientIP(request);
        const rateLimitCheck = checkRateLimit(clientIP, {
            maxAttempts: 10,
            windowMs: 10 * 60 * 1000 // 10 minutes
        });

        if (rateLimitCheck.blocked) {
            return NextResponse.json(
                {
                    error: "Too many orders. Please try again later.",
                    retryAfter: rateLimitCheck.retryAfterMinutes
                },
                {
                    status: 429,
                    headers: {
                        'Retry-After': (rateLimitCheck.retryAfterSeconds || 0).toString(),
                        'X-RateLimit-Limit': '3',
                        'X-RateLimit-Remaining': '0',
                        'X-RateLimit-Reset': Math.ceil((rateLimitCheck.resetTime || Date.now()) / 1000).toString()
                    }
                }
            );
        }

        const formData = await request.formData();

        // Extract fields
        const orderId = formData.get("orderId") as string;
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const nationality = formData.get("nationality") as string;
        const whatsapp = formData.get("whatsapp") as string;
        const arrivalDate = formData.get("arrivalDate") as string;
        const flightNumber = formData.get("flightNumber") as string;
        const packageName = formData.get("packageName") as string;
        const originalPrice = Number(formData.get("originalPrice"));
        const discount = Number(formData.get("discount"));
        const totalPaid = Number(formData.get("totalPaid"));
        const paymentStatus = formData.get("paymentStatus") as string;
        const midtransId = formData.get("midtransId") as string;
        const imei = formData.get("imei") as string;
        const passportFile = formData.get("passport") as File | null;

        // --- VALIDATION ---

        // 1. Required fields
        if (!orderId || !name || !email || !imei) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 2. Email format validation
        if (!isValidEmail(email)) {
            return NextResponse.json({ error: VALIDATION_ERRORS.EMAIL }, { status: 400 });
        }

        // 3. Name validation
        if (!isValidName(name)) {
            return NextResponse.json({ error: VALIDATION_ERRORS.NAME }, { status: 400 });
        }

        // 4. IMEI validation (15 digits)
        if (!isValidIMEI(imei)) {
            return NextResponse.json({ error: VALIDATION_ERRORS.IMEI }, { status: 400 });
        }

        // 5. Phone number validation (if provided)
        if (whatsapp && !isValidPhone(whatsapp)) {
            return NextResponse.json({ error: VALIDATION_ERRORS.PHONE }, { status: 400 });
        }

        // 6. Flight number validation (if provided)
        if (flightNumber && !isValidFlightNumber(flightNumber)) {
            return NextResponse.json({ error: VALIDATION_ERRORS.FLIGHT }, { status: 400 });
        }

        // 7. Sanitize string inputs
        const sanitizedName = sanitizeString(name);
        const sanitizedEmail = sanitizeString(email);
        const sanitizedNationality = nationality ? sanitizeString(nationality) : "";

        // 8. File size and type validation
        if (passportFile && passportFile.size > 0) {
            // Max size 5MB
            if (!isValidFileSize(passportFile.size, 5)) {
                return NextResponse.json({ error: VALIDATION_ERRORS.FILE_SIZE(5) }, { status: 400 });
            }

            // Allowed types
            if (!isValidImageType(passportFile.type)) {
                return NextResponse.json({ error: VALIDATION_ERRORS.FILE_TYPE }, { status: 400 });
            }
        }

        // --- END VALIDATION ---

        // Check Cloudinary configuration
        if (!CLOUD_API_KEY || !CLOUD_API_SECRET) {
            console.error("Cloudinary credentials not configured");
            return NextResponse.json(
                { success: false, error: "Cloudinary credentials not configured. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local" },
                { status: 500 }
            );
        }

        console.log("=== ORDER API STARTED ===");
        console.log("Using Cloudinary for file uploads");
        console.log("Order ID:", orderId);

        // Upload passport photo to Cloudinary
        let passportUrl = "";
        if (passportFile && passportFile.size > 0) {
            try {
                console.log("Uploading passport to Cloudinary...");
                console.log("File:", passportFile.name, "Size:", passportFile.size, "Type:", passportFile.type);

                // Convert File to buffer for Cloudinary
                const arrayBuffer = await passportFile.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const base64Data = buffer.toString("base64");
                const dataUri = `data:${passportFile.type};base64,${base64Data}`;

                const result = await new Promise<string>((resolve, reject) => {
                    cloudinary.uploader.upload(
                        dataUri,
                        {
                            folder: `bali-esim/orders/${orderId}`,
                            resource_type: "image"
                        },
                        (error, result) => {
                            if (error) {
                                console.error("Cloudinary upload error:", error);
                                reject(error);
                            } else {
                                console.log("Cloudinary upload successful!");
                                console.log("Public ID:", result?.public_id);
                                resolve(result?.secure_url || "");
                            }
                        }
                    );
                });

                passportUrl = result as string;
                console.log("Passport URL:", passportUrl);
            } catch (uploadError) {
                console.error("Passport upload failed:", uploadError);
            }
        }

        // Generate QR Code and upload to Cloudinary
        let qrCodeUrl = "";
        let qrBuffer: Buffer | undefined;
        try {
            console.log("Generating QR Code...");

            // QR contains order details for outlet staff to scan
            const qrData = JSON.stringify({
                orderId,
                name: sanitizedName,
                email: sanitizedEmail,
                package: packageName,
                totalPaid,
                imei,
                arrivalDate,
                status: "VERIFIED",
            });

            qrBuffer = await QRCode.toBuffer(qrData, {
                width: 400,
                margin: 2,
                color: { dark: "#1a1a2e", light: "#ffffff" },
            });

            console.log("QR Code generated, uploading to Cloudinary...");

            const qrBase64 = qrBuffer.toString("base64");
            const qrDataUri = `data:image/png;base64,${qrBase64}`;

            const qrResult = await new Promise<string>((resolve, reject) => {
                cloudinary.uploader.upload(
                    qrDataUri,
                    {
                        folder: `bali-esim/qr-codes/${orderId}`,
                        resource_type: "image"
                    },
                    (error, result) => {
                        if (error) {
                            console.error("QR Code upload error:", error);
                            reject(error);
                        } else {
                            console.log("QR Code upload successful!");
                            console.log("Public ID:", result?.public_id);
                            resolve(result?.secure_url || "");
                        }
                    }
                );
            });

            qrCodeUrl = qrResult as string;
            console.log("QR Code URL:", qrCodeUrl);
        } catch (qrError) {
            console.error("QR generation failed:", qrError);
        }

        // Save to Supabase
        const now = new Date();
        const dateStr = now.toISOString();

        console.log("Saving order to Supabase...");

        const { appendOrder } = await import("@/lib/db/orders");

        await appendOrder({
            order_id: orderId,
            date: dateStr,
            name: sanitizedName,
            email: sanitizedEmail,
            nationality: sanitizedNationality,
            whatsapp: whatsapp ? sanitizeString(whatsapp) : "-",
            arrival_date: arrivalDate,
            flight_number: flightNumber,
            package_name: packageName,
            original_price: originalPrice,
            discount: discount,
            total_paid: totalPaid,
            payment_status: paymentStatus || "PAID",
            midtrans_id: midtransId || "-",
            passport_url: passportUrl,
            imei: imei,
            qr_code_url: qrCodeUrl,
            status: "KYC Submitted"
        });

        console.log("Order saved successfully!");

        // Send confirmation email with QR code (non-blocking)
        let emailSent = false;
        if (qrBuffer && process.env.EMAIL_USER) {
            try {
                console.log("Sending confirmation email...");

                emailSent = await sendOrderConfirmation({
                    orderId,
                    customerName: sanitizedName,
                    customerEmail: sanitizedEmail,
                    packageName,
                    totalPaid,
                    arrivalDate,
                    imei,
                    qrCodeBuffer: qrBuffer,
                    isEsim: packageName.toLowerCase().includes("esim"),
                });

                console.log("Email sent:", emailSent);
            } catch (emailError) {
                console.error("Email failed (order still saved):", emailError);
            }
        }

        return NextResponse.json({
            success: true,
            message: "Order saved successfully",
            orderId,
            passportUrl,
            qrCodeUrl,
            emailSent,
        });
    } catch (error: unknown) {
        console.error("Order API error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to save order" },
            { status: 500 }
        );
    }
}
