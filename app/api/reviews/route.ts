import { NextRequest, NextResponse } from "next/server";
import { getAllReviews, addReview } from "@/lib/db/reviews";

// GET - Fetch all reviews
export async function GET() {
    try {
        const reviews = await getAllReviews();

        // Filter only 4-5 star reviews
        const filteredReviews = reviews.filter((r) => r.approved);

        return NextResponse.json({
            success: true,
            reviews: filteredReviews,
            total: filteredReviews.length
        });
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Failed to fetch reviews"
            },
            { status: 500 }
        );
    }
}

// POST - Submit new review
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, nationality, rating, text } = body;

        // Validate input
        if (!name || typeof name !== "string" || name.trim().length < 2) {
            return NextResponse.json(
                { success: false, error: "Name must be at least 2 characters" },
                { status: 400 }
            );
        }

        if (!nationality || typeof nationality !== "string") {
            return NextResponse.json(
                { success: false, error: "Nationality is required" },
                { status: 400 }
            );
        }

        if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
            return NextResponse.json(
                { success: false, error: "Rating must be between 1 and 5" },
                { status: 400 }
            );
        }

        if (!text || typeof text !== "string" || text.trim().length < 10) {
            return NextResponse.json(
                { success: false, error: "Review must be at least 10 characters" },
                { status: 400 }
            );
        }

        // Save to Supabase
        const reviewData = {
            name: name.trim(),
            nationality,
            rating,
            text: text.trim(),
            approved: rating >= 4, // Auto-approve 4-5 star reviews
            date: new Date().toISOString()
        };

        const newReview = await addReview(reviewData);

        // Return success with message based on rating
        const message =
            rating >= 4
                ? "Thank you for your review! Your feedback helps others choose BaliESIM."
                : "Thank you for your feedback. We're constantly working to improve our service.";

        return NextResponse.json({
            success: true,
            message,
            review: newReview,
            displayed: rating >= 4
        });
    } catch (error) {
        console.error("Error submitting review:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Failed to submit review"
            },
            { status: 500 }
        );
    }
}
