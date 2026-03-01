import nodemailer from "nodemailer";
import { readFile } from "fs/promises";
import path from "path";

// Create reusable transporter (using simple auth for testing)
function getTransporter() {
    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD,
        },
    });
}

interface OrderEmailData {
    orderId: string;
    customerName: string;
    customerEmail: string;
    packageName: string;
    totalPaid: number;
    arrivalDate: string;
    imei: string;
    qrCodePath?: string; // local file path relative to public/
    qrCodeBuffer?: Buffer; // Buffer containing the QR code image
    isEsim: boolean;
}

function formatIDR(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(amount);
}

function generateEmailHTML(data: OrderEmailData): string {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0; padding:0; background-color:#f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="max-width:600px; margin:0 auto; padding:20px;">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #f97316, #f59e0b); border-radius:16px 16px 0 0; padding:32px 24px; text-align:center;">
                <h1 style="margin:0; color:white; font-size:28px; font-weight:800;">🌴 BaliESIM</h1>
                <p style="margin:8px 0 0; color:rgba(255,255,255,0.9); font-size:14px;">Your order is confirmed!</p>
            </div>

            <!-- Body -->
            <div style="background:white; padding:32px 24px; border-radius:0 0 16px 16px; box-shadow:0 4px 24px rgba(0,0,0,0.06);">
                
                <h2 style="margin:0 0 4px; color:#1a1a2e; font-size:22px;">Hi ${data.customerName}! 👋</h2>
                <p style="margin:0 0 24px; color:#6b7280; font-size:14px; line-height:1.6;">
                    Thank you for your purchase. Your ${data.isEsim ? "eSIM" : "SIM card"} order has been verified and is ready.
                </p>

                <!-- QR Code Card -->
                <div style="background:#fafafa; border:2px solid #f3f4f6; border-radius:16px; padding:24px; text-align:center; margin-bottom:24px;">
                    <p style="margin:0 0 4px; color:#9ca3af; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">Your Pickup QR Code</p>
                    <img src="cid:qrcode" alt="QR Code" style="width:200px; height:200px; margin:12px auto; display:block;" />
                    <p style="margin:8px 0 0; color:#6b7280; font-size:12px;">Show this QR code at our outlet</p>
                    <p style="margin:4px 0 0; color:#9ca3af; font-size:11px; font-family:monospace;">${data.orderId}</p>
                </div>

                <!-- Order Details -->
                <div style="background:#fafafa; border-radius:12px; padding:20px; margin-bottom:24px;">
                    <h3 style="margin:0 0 16px; color:#1a1a2e; font-size:14px; font-weight:700;">📋 Order Details</h3>
                    <table style="width:100%; border-collapse:collapse;">
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px; border-bottom:1px solid #e5e7eb;">Package</td>
                            <td style="padding:8px 0; color:#1a1a2e; font-size:13px; font-weight:600; text-align:right; border-bottom:1px solid #e5e7eb;">${data.packageName}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px; border-bottom:1px solid #e5e7eb;">Total Paid</td>
                            <td style="padding:8px 0; color:#f97316; font-size:13px; font-weight:700; text-align:right; border-bottom:1px solid #e5e7eb;">${formatIDR(data.totalPaid)}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px; border-bottom:1px solid #e5e7eb;">Arrival Date</td>
                            <td style="padding:8px 0; color:#1a1a2e; font-size:13px; font-weight:600; text-align:right; border-bottom:1px solid #e5e7eb;">${data.arrivalDate}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px;">IMEI</td>
                            <td style="padding:8px 0; color:#1a1a2e; font-size:13px; font-weight:600; text-align:right; font-family:monospace;">${data.imei}</td>
                        </tr>
                    </table>
                </div>

                <!-- Next Steps -->
                <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:12px; padding:16px; margin-bottom:24px;">
                    <h3 style="margin:0 0 8px; color:#c2410c; font-size:13px; font-weight:700;">📍 What's Next?</h3>
                    ${data.isEsim ? `
                    <p style="margin:0; color:#9a3412; font-size:12px; line-height:1.6;">
                        Your eSIM will be activated shortly. You'll receive a separate email with your eSIM QR code for installation. Simply scan it in your phone settings!
                    </p>
                    ` : `
                    <p style="margin:0; color:#9a3412; font-size:12px; line-height:1.6;">
                        Show your QR code at any of our BaliESIM outlets in Bali. Our staff will scan it and hand you your activated SIM card — ready to use instantly!
                    </p>
                    `}
                </div>

                <!-- Support -->
                <div style="text-align:center; padding-top:16px; border-top:1px solid #f3f4f6;">
                    <p style="margin:0 0 4px; color:#6b7280; font-size:12px;">Need help? Contact us anytime</p>
                    <p style="margin:0; color:#f97316; font-size:13px; font-weight:600;">support@baliesim.com</p>
                </div>
            </div>

            <!-- Footer -->
            <div style="text-align:center; padding:20px;">
                <p style="margin:0; color:#9ca3af; font-size:11px;">© 2026 BaliESIM · All rights reserved</p>
                <p style="margin:4px 0 0; color:#d1d5db; font-size:10px;">This email was sent to ${data.customerEmail}</p>
            </div>
        </div>
    </body>
    </html>
    `;
}

function generateStatusUpdateHTML(data: OrderEmailData, status: "approved" | "rejected"): string {
    const isApproved = status === "approved";
    const statusColor = isApproved ? "#10b981" : "#ef4444";
    const statusIcon = isApproved ? "✅" : "❌";
    const statusText = isApproved ? "Approved" : "Rejected";
    const bgColor = isApproved ? "#d1fae5" : "#fee2e2";
    const borderColor = isApproved ? "#a7f3d0" : "#fecaca";

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0; padding:0; background-color:#f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="max-width:600px; margin:0 auto; padding:20px;">

            <!-- Header -->
            <div style="background: linear-gradient(135deg, #f97316, #f59e0b); border-radius:16px 16px 0 0; padding:32px 24px; text-align:center;">
                <h1 style="margin:0; color:white; font-size:28px; font-weight:800;">🌴 BaliESIM</h1>
                <p style="margin:8px 0 0; color:rgba(255,255,255,0.9); font-size:14px;">Order status update</p>
            </div>

            <!-- Body -->
            <div style="background:white; padding:32px 24px; border-radius:0 0 16px 16px; box-shadow:0 4px 24px rgba(0,0,0,0.06);">

                <!-- Status Banner -->
                <div style="background:${bgColor}; border:1px solid ${borderColor}; border-radius:12px; padding:24px; text-align:center; margin-bottom:24px;">
                    <span style="font-size:48px; display:block; margin-bottom:8px;">${statusIcon}</span>
                    <h2 style="margin:0; color:${statusColor}; font-size:24px; font-weight:700;">Order ${statusText}</h2>
                    <p style="margin:8px 0 0; color:#6b7280; font-size:14px; font-family:monospace;">${data.orderId}</p>
                </div>

                <h3 style="margin:0 0 4px; color:#1a1a2e; font-size:20px;">Hi ${data.customerName}!</h3>
                <p style="margin:0 0 24px; color:#6b7280; font-size:14px; line-height:1.6;">
                    ${isApproved
                        ? "Great news! Your order has been approved. Your " + (data.isEsim ? "eSIM" : "SIM card") + " is ready."
                        : "We're sorry to inform you that your order has been rejected. Please contact support for more information."
                    }
                </p>

                <!-- Order Details -->
                <div style="background:#fafafa; border-radius:12px; padding:20px; margin-bottom:24px;">
                    <h3 style="margin:0 0 16px; color:#1a1a2e; font-size:14px; font-weight:700;">📋 Order Details</h3>
                    <table style="width:100%; border-collapse:collapse;">
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px; border-bottom:1px solid #e5e7eb;">Package</td>
                            <td style="padding:8px 0; color:#1a1a2e; font-size:13px; font-weight:600; text-align:right; border-bottom:1px solid #e5e7eb;">${data.packageName}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px; border-bottom:1px solid #e5e7eb;">Total Paid</td>
                            <td style="padding:8px 0; color:#f97316; font-size:13px; font-weight:700; text-align:right; border-bottom:1px solid #e5e7eb;">${formatIDR(data.totalPaid)}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px; border-bottom:1px solid #e5e7eb;">Arrival Date</td>
                            <td style="padding:8px 0; color:#1a1a2e; font-size:13px; font-weight:600; text-align:right; border-bottom:1px solid #e5e7eb;">${data.arrivalDate}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0; color:#6b7280; font-size:13px;">Status</td>
                            <td style="padding:8px 0; color:${statusColor}; font-size:13px; font-weight:700; text-align:right; text-transform:uppercase;">${statusText}</td>
                        </tr>
                    </table>
                </div>

                ${isApproved && data.qrCodeBuffer ? `
                <!-- QR Code Card (Only for approved) -->
                <div style="background:#fafafa; border:2px solid #f3f4f6; border-radius:16px; padding:24px; text-align:center; margin-bottom:24px;">
                    <p style="margin:0 0 4px; color:#9ca3af; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">Your QR Code</p>
                    <img src="cid:qrcode" alt="QR Code" style="width:200px; height:200px; margin:12px auto; display:block;" />
                    <p style="margin:8px 0 0; color:#6b7280; font-size:12px;">${data.isEsim ? "Scan to install eSIM" : "Show this QR code at our outlet"}</p>
                </div>
                ` : ''}

                ${isApproved ? `
                <!-- Next Steps -->
                <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:12px; padding:16px; margin-bottom:24px;">
                    <h3 style="margin:0 0 8px; color:#059669; font-size:13px; font-weight:700;">✅ What's Next?</h3>
                    ${data.isEsim ? `
                    <p style="margin:0; color:#047857; font-size:12px; line-height:1.6;">
                        Scan the QR code above in your phone settings to install your eSIM. Once installed, you'll be ready to use your data as soon as you arrive in Bali!
                    </p>
                    ` : `
                    <p style="margin:0; color:#047857; font-size:12px; line-height:1.6;">
                        Show your QR code at any of our BaliESIM outlets in Bali. Our staff will scan it and hand you your activated SIM card — ready to use instantly!
                    </p>
                    `}
                </div>
                ` : `
                <!-- Rejection Notice -->
                <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:12px; padding:16px; margin-bottom:24px;">
                    <h3 style="margin:0 0 8px; color:#b91c1c; font-size:13px; font-weight:700;">❓ Need Help?</h3>
                    <p style="margin:0; color:#991b1b; font-size:12px; line-height:1.6;">
                        If you believe this is a mistake or need more information, please contact our support team. We're here to help!
                    </p>
                </div>
                `}

                <!-- Support -->
                <div style="text-align:center; padding-top:16px; border-top:1px solid #f3f4f6;">
                    <p style="margin:0 0 4px; color:#6b7280; font-size:12px;">Need help? Contact us anytime</p>
                    <p style="margin:0; color:#f97316; font-size:13px; font-weight:600;">support@baliesim.com</p>
                </div>
            </div>

            <!-- Footer -->
            <div style="text-align:center; padding:20px;">
                <p style="margin:0; color:#9ca3af; font-size:11px;">© 2026 BaliESIM · All rights reserved</p>
                <p style="margin:4px 0 0; color:#d1d5db; font-size:10px;">This email was sent to ${data.customerEmail}</p>
            </div>
        </div>
    </body>
    </html>
    `;
}

export async function sendOrderConfirmation(data: OrderEmailData): Promise<boolean> {
    try {
        const transporter = getTransporter();

        let qrBuffer: Buffer;
        if (data.qrCodeBuffer) {
            qrBuffer = data.qrCodeBuffer;
        } else if (data.qrCodePath) {
            const qrFilePath = path.join(process.cwd(), "public", data.qrCodePath);
            qrBuffer = await readFile(qrFilePath);
        } else {
            console.error("No QR code provided for email");
            return false;
        }

        await transporter.sendMail({
            from: `"BaliESIM" <${process.env.EMAIL_USER}>`,
            to: data.customerEmail,
            subject: `✅ Order Confirmed — ${data.orderId} | BaliESIM`,
            html: generateEmailHTML(data),
            attachments: [
                {
                    filename: `${data.orderId}_qr.png`,
                    content: qrBuffer,
                    cid: "qrcode",
                },
            ],
        });

        console.log(`Email sent to ${data.customerEmail} for order ${data.orderId}`);
        return true;
    } catch (error) {
        console.error("Email send failed:", error);
        return false;
    }
}

export async function sendOrderStatusUpdate(data: OrderEmailData, status: "approved" | "rejected"): Promise<boolean> {
    try {
        const transporter = getTransporter();

        const attachments: any[] = [];

        // Only include QR code for approved orders
        if (status === "approved") {
            if (data.qrCodeBuffer) {
                attachments.push({
                    filename: `${data.orderId}_qr.png`,
                    content: data.qrCodeBuffer,
                    cid: "qrcode",
                });
            } else if (data.qrCodePath) {
                const qrFilePath = path.join(process.cwd(), "public", data.qrCodePath);
                const qrBuffer = await readFile(qrFilePath);
                attachments.push({
                    filename: `${data.orderId}_qr.png`,
                    content: qrBuffer,
                    cid: "qrcode",
                });
            }
        }

        await transporter.sendMail({
            from: `"BaliESIM" <${process.env.EMAIL_USER}>`,
            to: data.customerEmail,
            subject: `${status === "approved" ? "✅" : "❌"} Order ${status} — ${data.orderId} | BaliESIM`,
            html: generateStatusUpdateHTML(data, status),
            attachments,
        });

        console.log(`Status update email sent to ${data.customerEmail} for order ${data.orderId} - Status: ${status}`);
        return true;
    } catch (error) {
        console.error("Status update email send failed:", error);
        return false;
    }
}
