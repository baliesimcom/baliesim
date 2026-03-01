import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createClient } from '@supabase/supabase-js'

// =====================================================
// Supabase Configuration
// =====================================================
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Redirect /admin to /admin/dashboard
    if (pathname === "/admin") {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    // Skip protection for:
    // - Login page
    // - Static assets
    // - Public promo codes API
    // - Health check
    if (
        pathname === "/admin/login" ||
        pathname === "/api/admin/login" ||
        pathname.startsWith("/_next") ||
        pathname.startsWith("/static") ||
        pathname === "/api/admin/test-email" ||
        pathname === "/api/promo/public"
    ) {
        return NextResponse.next();
    }

    // =====================================================
    // Protect admin routes
    // =====================================================
    if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
        // Get Supabase access token from cookies
        const accessToken = request.cookies.get("sb-access-token")?.value;

        if (!accessToken) {
            // For API routes, return 401
            if (pathname.startsWith("/api/")) {
                return NextResponse.json(
                    { success: false, message: "Unauthorized - No session" },
                    { status: 401 }
                );
            }
            // For UI routes, redirect to login page
            const loginUrl = new URL("/admin/login", request.url);
            loginUrl.searchParams.set("redirect", pathname);
            return NextResponse.redirect(loginUrl);
        }

        // Verify user and check admin role
        try {
            // Get user from Supabase
            const { data: { user }, error } = await supabase.auth.getUser(accessToken);

            if (error || !user) {
                console.error('Auth error:', error);

                if (pathname.startsWith("/api/")) {
                    return NextResponse.json(
                        { success: false, message: "Unauthorized - Invalid session" },
                        { status: 401 }
                    );
                }

                const loginUrl = new URL("/admin/login", request.url);
                loginUrl.searchParams.set("redirect", pathname);
                return NextResponse.redirect(loginUrl);
            }

            // Check if user has admin role
            const isAdmin = user.user_metadata?.role === 'admin' || user.user_metadata?.isAdmin === true;

            if (!isAdmin) {
                console.error('User not admin:', user.email);

                if (pathname.startsWith("/api/")) {
                    return NextResponse.json(
                        { success: false, message: "Forbidden - Admin access only" },
                        { status: 403 }
                    );
                }

                const loginUrl = new URL("/admin/login", request.url);
                loginUrl.searchParams.set("redirect", pathname);
                return NextResponse.redirect(loginUrl);
            }

            // User is authenticated and has admin role - allow access
        } catch (authError) {
            console.error('Auth verification error:', authError);

            if (pathname.startsWith("/api/")) {
                return NextResponse.json(
                    { success: false, message: "Unauthorized" },
                    { status: 401 }
                );
            }

            const loginUrl = new URL("/admin/login", request.url);
            loginUrl.searchParams.set("redirect", pathname);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

// Configure which routes => middleware should run on
export const config = {
    matcher: [
        "/admin/:path*",
        "/api/admin/:path*",
    ],
};
