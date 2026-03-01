import { NextResponse } from "next/server";
import { uploadToDrive } from "@/lib/googleSheets";

export async function POST() {
    try {
        console.log("=== GOOGLE DRIVE TEST ===");
        console.log("Folder ID:", process.env.GOOGLE_DRIVE_FOLDER_ID);
        console.log("Service Account:", process.env.GOOGLE_SERVICE_ACCOUNT_JSON ? "Configured" : "Not configured");

        // Test upload with simple text file
        const testContent = "Test file from BaliESIM - " + new Date().toISOString();
        const buffer = Buffer.from(testContent, "utf8");
        const fileName = "test-drive-upload-" + Date.now() + ".txt";

        console.log("Uploading file:", fileName);
        console.log("File size:", buffer.length, "bytes");

        const url = await uploadToDrive(fileName, "text/plain", buffer);

        console.log("✓ Upload successful!");
        console.log("URL:", url);

        return NextResponse.json({
            success: true,
            message: "Upload successful",
            url,
            fileName
        });
    } catch (error: unknown) {
        console.error("=== UPLOAD FAILED ===");
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("Error:", message);
        if (error instanceof Error) {
            console.error("Stack:", error.stack);
        }

        return NextResponse.json({
            success: false,
            error: message,
            stack: error instanceof Error ? error.stack : undefined
        }, { status: 500 });
    }
}
