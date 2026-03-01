import { NextRequest, NextResponse } from "next/server";
import { signIn, verifyAdminRole } from "@/lib/auth-supabase";
import { checkRateLimit, getClientIP } from "@/lib/rateLimiter";

// Rate limiting configuration for admin login
const LOGIN_RATE_LIMIT = {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000 // Per 15 minutes
};

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // Validate input
        if (!email || !password || typeof email !== "string" || typeof password !== "string") {
            return NextResponse.json(
                { success: false, message: "Email and password are required" },
                { status: 400 }
            );
        }

        // Rate limiting check
        const clientIP = getClientIP(request);
        const rateLimitResult = checkRateLimit(clientIP, LOGIN_RATE_LIMIT);

        if (rateLimitResult.blocked) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Too many attempts. Please try again after ${rateLimitResult.retryAfterMinutes || Math.ceil(rateLimitResult.retryAfterSeconds! / 60)}  minutes.`,
                    blocked: true,
                    retryAfterMinutes: rateLimitResult.retryAfterMinutes
                },
                { status: 429 }
            );
        }

        // Check if already logged in (using session from request)
        const { cookies } = await import('next/headers')
        const cookieStore = await cookies()
        const existingSession = cookieStore.get('supabase-auth-token')

        if (existingSession) {
            // Verify admin role
            const isAdmin = await verifyAdminRole()
            if (isAdmin) {
                return NextResponse.json({
                    success: true,
                    message: "Already logged in",
                    redirect: "/admin/dashboard"
                });
            }
        }

        // Sign in with Supabase
        const { user, session } = await signIn(email, password);

        // Verify admin role after sign in
        const isAdmin = await verifyAdminRole()

        if (!isAdmin) {
            // Sign out if not admin
            await import('@/lib/auth-supabase').then(mod => mod.signOut())
            return NextResponse.json(
                { success: false, message: "Access denied. Admin access only." },
                { status: 403 }
            );
        }

        // Create response with Supabase session cookies
        const response = NextResponse.json({
            success: true,
            message: "Login successful",
            redirect: "/admin/dashboard",
            user: {
                id: user.id,
                email: user.email,
            }
        });

        // Set Supabase auth cookies
        if (session.access_token) {
            response.cookies.set('sb-access-token', session.access_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: "/"
            });
        }

        if (session.refresh_token) {
            response.cookies.set('sb-refresh-token', session.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: "/"
            });
        }

        return response;
    } catch (error) {
        console.error("Login error:", error);

        // Check for specific Supabase errors
        const errorMessage = error instanceof Error ? error.message : "Server error occurred"

        if (errorMessage.includes('Invalid login credentials')) {
            return NextResponse.json(
                { success: false, message: "Incorrect email or password" },
                { status: 401 }
            );
        }

        if (errorMessage.includes('Email not confirmed')) {
            return NextResponse.json(
                { success: false, message: "Please confirm your email first" },
                { status: 403 }
            );
        }

        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const { cookies } = await import('next/headers')
        const cookieStore = await cookies()
        const sessionToken = cookieStore.get('sb-access-token')

        if (!sessionToken) {
            return NextResponse.json({ authenticated: false }, { status: 401 });
        }

        // Verify admin role
        const isAdmin = await verifyAdminRole()

        return NextResponse.json({
            authenticated: isAdmin
        }, {
            status: isAdmin ? 200 : 403
        });
    } catch {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }
}

// Logout endpoint
export async function DELETE(request: NextRequest) {
    try {
        const { signOut } = await import('@/lib/auth-supabase')
        await signOut()

        const response = NextResponse.json({
            success: true,
            message: "Logged out successfully"
        });

        // Clear Supabase cookies
        response.cookies.delete('sb-access-token')
        response.cookies.delete('sb-refresh-token')
        response.cookies.delete('admin_auth') // Old cookie

        return response;
    } catch (error) {
        console.error("Logout error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to logout" },
            { status: 500 }
        );
    }
}
