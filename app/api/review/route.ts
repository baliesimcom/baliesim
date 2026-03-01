import { NextRequest, NextResponse } from "next/server";
import { appendReview, ReviewData } from "@/lib/googleSheets";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, nationality, rating, text } = body;

        if (!name || !nationality || !rating || !text) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        const reviewData: ReviewData = {
            name,
            nationality,
            rating,
            text,
            date: new Date().toISOString().split("T")[0],
        };

        await appendReview(reviewData);

        return NextResponse.json({ success: true });
    } catch (error: unknown) {
        console.error("Error saving review:", error);
        return NextResponse.json(
            { error: "Failed to save review", details: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
