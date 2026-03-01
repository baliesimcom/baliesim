import { NextRequest, NextResponse } from "next/server";
import { signOut } from "@/lib/auth-supabase";

export async function POST(request: NextRequest) {
    try {
        await signOut();

        const response = NextResponse.json({
            success: true,
            message: "Logged out successfully"
        });

        // Clear all auth cookies
        response.cookies.delete('sb-access-token')
        response.cookies.delete('sb-refresh-token')
        response.cookies.delete('admin_auth') // Old cookie

        return response;
    } catch (error: unknown) {
        console.error("Logout error:", error);
        return NextResponse.json(
            { success: false, message: error instanceof Error ? error.message : "Failed to logout" },
            { status: 500 }
        );
    }
}
