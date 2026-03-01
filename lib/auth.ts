import { cookies } from "next/headers";
import crypto from "crypto";

// Session configuration
const SESSION_CONFIG = {
    maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    expiryBuffer: 60 * 5 // 5 minutes buffer
};

// Secure hash function for password
export function secureHash(str: string): string {
    return crypto.createHash("sha256").update(str.trim()).digest("hex");
}

// Verify admin authentication (for server components)
export async function verifyAdminAuth(): Promise<boolean> {
    try {
        const cookieStore = await cookies();
        const authCookie = cookieStore.get("admin_auth");
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!authCookie || !adminPassword) {
            return false;
        }

        // Check if session is expired (includes expiry timestamp)
        if (isSessionExpired(authCookie.value)) {
            return false;
        }

        // Compare with secure hash
        return authCookie.value.split(':')[0] === secureHash(adminPassword);
    } catch {
        return false;
    }
}

// Verify admin authentication from request cookies (for API routes)
// Note: Middleware already validates the hash, so we just check the cookie exists and is not expired
export function verifyAdminAuthFromRequest(request: Request): boolean {
    try {
        const cookieHeader = request.headers.get("cookie");
        if (!cookieHeader) return false;

        const cookies = parseCookies(cookieHeader);
        const authCookie = cookies.admin_auth;

        if (!authCookie) {
            return false;
        }

        // Check if session is expired
        if (isSessionExpired(authCookie)) {
            return false;
        }

        // Trust that middleware already validated the hash
        return true;
    } catch {
        return false;
    }
}

// Check if session is expired based on timestamp
function isSessionExpired(token: string): boolean {
    try {
        // Token format: hash:expiryTimestamp
        const parts = token.split(':');
        if (parts.length !== 2) {
            // Old format without expiry - consider expired
            return true;
        }

        const expiryTime = parseInt(parts[1], 10);
        const currentTime = Date.now();

        // Add buffer time for clock skew
        return currentTime > (expiryTime + SESSION_CONFIG.expiryBuffer);
    } catch {
        // If we can't parse expiry, consider expired
        return true;
    }
}

// Parse cookies from cookie header
function parseCookies(cookieHeader: string): Record<string, string> {
    const cookies: Record<string, string> = {};
    cookieHeader.split(";").forEach(cookie => {
        const parts = cookie.trim().split("=");
        if (parts.length >= 2) {
            const name = parts[0];
            const value = parts.slice(1).join("=");
            cookies[name] = value;
        }
    });
    return cookies;
}

// Check if password is correct (for login)
export function verifyPassword(password: string): boolean {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
        return false;
    }
    return secureHash(password) === secureHash(adminPassword);
}

// Generate auth token with expiry timestamp
export function generateAuthToken(password: string): string {
    const hash = secureHash(password);
    const expiryTime = Date.now() + (SESSION_CONFIG.maxAge * 1000);
    // Format: hash:expiryTimestamp
    return `${hash}:${expiryTime}`;
}
