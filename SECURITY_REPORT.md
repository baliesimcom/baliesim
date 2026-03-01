# BaliESIM - Security Assessment Report

**Date**: 2026-02-27
**Assessment Type**: Defensive Security Review
**Scope**: BaliESIM Web Application

---

## Executive Summary

This security assessment identifies **HIGH RISK** vulnerabilities that should be addressed before deploying to production. The application currently lacks proper authentication for the admin dashboard and has several other security concerns.

---

## Critical Vulnerabilities (HIGH RISK)

### 1. 🔴 **No Authentication on Admin Dashboard**

**Severity**: CRITICAL
**Location**: `/app/admin/page.tsx` and `/app/api/admin/orders/route.ts`

**Issue**: The admin dashboard is completely open and accessible to anyone who knows the URL. Anyone can:
- View all customer orders including PII (Personally Identifiable Information)
- View passport photos
- Approve/Reject/Complete orders
- Access customer email addresses, phone numbers, flight details

**Impact**: Data breach, unauthorized order manipulation, privacy violation

**Recommendation**:
```typescript
// Add authentication middleware for admin routes
// Options:
// 1. Simple password protection (basic auth)
// 2. NextAuth.js / Auth.js
// 3. Firebase Authentication
// 4. Custom JWT-based authentication

// Example with Next.js middleware:
// middleware.ts
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    const authHeader = request.headers.get('authorization');
    if (!verifyAdminToken(authHeader)) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }
}
```

---

### 2. 🔴 **No CSRF Protection**

**Severity**: HIGH
**Location**: All API endpoints (`/api/order`, `/api/admin/orders`, `/api/payment/midtrans`)

**Issue**: No CSRF (Cross-Site Request Forgery) tokens are used. An attacker could:
- Submit fake orders on behalf of users
- Change order statuses via admin API
- Make unauthorized Midtrans payment requests

**Impact**: Unauthorized actions performed on behalf of authenticated users

**Recommendation**:
- Use Next.js built-in CSRF protection
- Implement SameSite cookie attributes
- Add CSRF token validation for state-changing requests

---

### 3. 🔴 **No Rate Limiting**

**Severity**: HIGH
**Location**: All API endpoints

**Issue**: No rate limiting on any API endpoint. This allows:
- DDoS attacks
- Brute force attacks on admin (if protected)
- Spam orders submission
- Abuse of Cloudinary upload quotas

**Impact**: Service disruption, resource exhaustion, cost overruns

**Recommendation**:
```typescript
// Implement rate limiting with:
// - upstash/ratelimit
// - @upstash/ratelimit
// - express-rate-limit (if using custom server)
// - Vercel Edge Config with IP-based limiting
```

---

## High Risk Vulnerabilities

### 4. 🟠 **Exposed Sensitive Environment Variables**

**Severity**: HIGH
**Location**: `.env.local`

**Issue**:
- `NEXT_PUBLIC_CLOUDINARY_API_KEY` and `NEXT_PUBLIC_CLOUDINARY_API_SECRET` are prefixed with `NEXT_PUBLIC_`, meaning they are exposed to the browser
- Cloudinary API secret should NEVER be exposed client-side
- Anyone viewing the page source can see your Cloudinary credentials

**Current Code** (`/app/api/order/route.ts:7-9`):
```typescript
const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "baliesim";
const CLOUD_API_KEY = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || "";
const CLOUD_API_SECRET = process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET || "";
```

**Impact**: Attackers can use your Cloudinary account to upload malicious files, delete your files, or exhaust your quota

**Recommendation**:
```typescript
// Remove NEXT_PUBLIC_ prefix from Cloudinary credentials
// Only server-side environment variables should be used:
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "baliesim";
const CLOUD_API_KEY = process.env.CLOUDINARY_API_KEY || "";
const CLOUD_API_SECRET = process.env.CLOUDINARY_API_SECRET || "";
```

---

### 5. 🟠 **Insufficient Input Validation**

**Severity**: HIGH
**Location**: `/app/api/order/route.ts:23-37`

**Issue**: Minimal validation on user inputs:
- Email format not validated
- No length limits on fields (could cause DoS with extremely long inputs)
- File upload size not limited on server side
- IMEI format not validated
- Flight number format not validated

**Current Code**:
```typescript
const email = formData.get("email") as string;
const name = formData.get("name") as string;
// ... no validation
```

**Impact**: Data corruption, database injection attacks, storage exhaustion

**Recommendation**:
```typescript
// Add comprehensive validation:
import { z } from 'zod';

const orderSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  imei: z.string().regex(/^\d{15}$/),
  arrivalDate: z.string().refine(date => !isNaN(Date.parse(date))),
  // ... validate other fields
});

// Validate before processing
const validatedData = orderSchema.parse(formData);

// Add file size limit
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
if (passportFile && passportFile.size > MAX_FILE_SIZE) {
  return NextResponse.json(
    { error: "File too large" },
    { status: 400 }
  );
}
```

---

### 6. 🟠 **No File Type Validation on Server**

**Severity**: HIGH
**Location**: `/app/api/order/route.ts:62`

**Issue**: Only checks `passportFile.size > 0` but doesn't validate:
- File type (could upload executable files disguised as images)
- MIME type spoofing
- Image dimensions (extremely large images)

**Current Code**:
```typescript
if (passportFile && passportFile.size > 0) {
    // No type validation
}
```

**Impact**: Malicious file upload, potential XSS via SVG, storage abuse

**Recommendation**:
```typescript
import { fileTypeFromBuffer } from 'file-type';

const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
if (passportFile && !allowedTypes.includes(passportFile.type)) {
  return NextResponse.json(
    { error: "Invalid file type" },
    { status: 400 }
  );
}

// Additionally verify with magic bytes
const buffer = await passportFile.arrayBuffer();
const type = await fileTypeFromBuffer(buffer);
if (!type || !allowedTypes.includes(type.mime)) {
  return NextResponse.json(
    { error: "Invalid file content" },
    { status: 400 }
  );
}
```

---

## Medium Risk Vulnerabilities

### 7. 🟡 **No Request Origin Validation**

**Severity**: MEDIUM
**Location**: All API endpoints

**Issue**: No CORS configuration or origin validation. API can be called from any domain.

**Impact**: Cross-origin attacks, API abuse

**Recommendation**:
```typescript
// Add CORS middleware
export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  const allowedOrigins = ['https://baliesim.com', 'https://www.baliesim.com'];
  const origin = request.headers.get('origin');

  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
  }

  return response;
}
```

---

### 8. 🟡 **No Payment Signature Verification**

**Severity**: MEDIUM
**Location**: `/app/api/payment/midtrans/route.ts`

**Issue**: No verification that payment callbacks actually came from Midtrans. An attacker could:
- Forge successful payment responses
- Bypass payment verification

**Impact**: Payment fraud, giving away services for free

**Recommendation**:
```typescript
// Verify Midtrans signature on callbacks
import crypto from 'crypto';

function verifyMidtransSignature(orderId: string, statusCode: string, grossAmount: string, signatureKey: string) {
  const stringToHash = `${orderId}${statusCode}${grossAmount}${process.env.MIDTRANS_SERVER_KEY}`;
  const hash = crypto.createHash('sha512').update(stringToHash).digest('hex');
  return hash === signatureKey;
}
```

---

### 9. 🟡 **Error Messages Expose Internal Details**

**Severity**: MEDIUM
**Location**: Multiple locations

**Issue**: Generic error handling but console logs may expose sensitive information in production. Some error messages reveal internal paths.

**Current Code**:
```typescript
console.error("Cloudinary upload error:", error);
```

**Impact**: Information disclosure to attackers

**Recommendation**:
```typescript
// Implement proper logging service
// Don't log errors to console in production
// Use structured logging without sensitive data
// Return generic error messages to users
```

---

### 10. 🟡 **Cloudinary URL is Exposed in QR Code Data**

**Severity**: MEDIUM
**Location**: `/app/api/order/route.ts:107-116`

**Issue**: QR code contains customer PII (name, email, package, IMEI) in plaintext. Anyone with the QR code can scan and see all details.

**Current Code**:
```typescript
const qrData = JSON.stringify({
    orderId,
    name,
    email,
    package: packageName,
    totalPaid,
    imei,
    arrivalDate,
    status: "VERIFIED",
});
```

**Impact**: Privacy disclosure

**Recommendation**:
```typescript
// Use encrypted data in QR code
// Or use order ID only and fetch from server
const qrData = JSON.stringify({
    orderId,
    token: hmac(orderId, SECRET), // Verify with server
    expiresAt: Date.now() + 86400000 // 24 hours
});
```

---

### 11. 🟡 **No Order ID Verification**

**Severity**: MEDIUM
**Location**: `/app/api/order/route.ts`

**Issue**: Order IDs are predictable and generated client-side (`BALI-1772137600464-N2IPH`). An attacker could guess valid order IDs and access other customers' data.

**Recommendation**:
- Use cryptographically secure random IDs
- Add server-side order ID generation
- Verify user can only access their own orders

---

### 12. 🟡 **No HTTPS Enforcement**

**Severity**: MEDIUM
**Location**: Application-wide

**Issue**: No explicit HTTPS enforcement. In production, this could lead to:
- Man-in-the-middle attacks
- Credential interception
- Data tampering

**Recommendation**:
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  if (request.headers.get('x-forwarded-proto') !== 'https' &&
      process.env.NODE_ENV === 'production') {
    url.protocol = 'https';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}
```

---

### 13. 🟡 **No Logging/Auditing**

**Severity**: MEDIUM
**Location**: Application-wide

**Issue**: No centralized logging or auditing system. Security events are not tracked.

**Recommendation**:
```typescript
// Implement structured logging
// Track: login attempts, order status changes, failed API calls, unusual patterns
// Use services like: Sentry, LogRocket, Datadog
```

---

## Low Risk Vulnerabilities

### 14. 🟢 **XSS Potential in Admin Dashboard**

**Severity**: LOW
**Location**: `/app/admin/page.tsx`

**Issue**: User data is rendered directly without sanitization in some places. While React generally prevents XSS, it's still a concern.

**Recommendation**:
- Ensure all user input is sanitized before rendering
- Use DOMPurify for any HTML content
- Validate all data on the server side

---

### 15. 🟢 **No Content Security Policy (CSP)**

**Severity**: LOW
**Location**: Application-wide

**Issue**: No CSP headers set. This could allow inline scripts and unauthorized resource loading.

**Recommendation**:
```typescript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; img-src 'self' data: https://res.cloudinary.com; script-src 'self' 'unsafe-inline';"
          }
        ]
      }
    ];
  }
}
```

---

### 16. 🟢 **No HSTS Header**

**Severity**: LOW
**Location**: Application-wide

**Issue**: No HTTP Strict Transport Security header.

**Recommendation**:
```typescript
headers: [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains'
  }
]
```

---

### 17. 🟢 **No X-Frame-Options Header**

**Severity**: LOW
**Location**: Application-wide

**Issue**: No protection against clickjacking.

**Recommendation**:
```typescript
headers: [
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  }
]
```

---

## Security Recommendations - Priority Order

### Immediate Actions (Before Production)

1. ✅ **Add authentication to admin dashboard** (CRITICAL)
2. ✅ **Remove NEXT_PUBLIC_ prefix from Cloudinary API_SECRET** (CRITICAL)
3. ✅ **Add rate limiting to all API endpoints** (HIGH)
4. ✅ **Add server-side input validation** (HIGH)
5. ✅ **Add file type and size validation** (HIGH)
6. ✅ **Add CSRF protection** (HIGH)

### Short-term (Within 1 Week)

7. Add Midtrans signature verification
8. Add request origin validation (CORS)
9. Add proper error handling without information disclosure
10. Encrypt QR code data or use order ID only
11. Add HTTPS enforcement middleware

### Medium-term (Within 1 Month)

12. Implement centralized logging/auditing
13. Add Content Security Policy headers
14. Add HSTS header
15. Add X-Frame-Options header
16. Implement order ID verification system

---

## Additional Best Practices

### 1. Dependency Security
```bash
# Run regularly
npm audit
npm audit fix

# Consider using Snyk or Dependabot
```

### 2. Environment Variable Management
- Never commit `.env.local` to git
- Use `.env.example` for template
- Rotate secrets regularly
- Use secret management services in production (Vercel Env, AWS Secrets Manager)

### 3. Payment Security
- Always verify payment on server side
- Never trust client-side payment status
- Implement webhook signature verification
- Keep audit logs of all payment transactions

### 4. Data Protection
- Consider encrypting sensitive data in Google Sheets
- Implement data retention policy
- Allow users to request data deletion (GDPR compliance)

### 5. Monitoring
- Set up uptime monitoring
- Monitor API error rates
- Track unusual activity patterns
- Set up alerts for security events

---

## Compliance Considerations

### GDPR
- User consent for data collection
- Right to data deletion
- Data portability
- Data breach notification

### Indonesia PDPA (Personal Data Protection Act)
- Similar to GDPR
- Requires explicit consent
- Data minimization principle

### PCI-DSS (for payments)
- Midtrans handles most compliance
- Never store full credit card numbers
- Follow Midtrans security guidelines

---

## Contact & Resources

- **OWASP Top 10**: https://owasp.org/www-project-top-ten/
- **Next.js Security**: https://nextjs.org/docs/app/building-your-application/configuring/security
- **Midtrans Security**: https://docs.midtrans.com/en/security-best-practices
- **Cloudinary Security**: https://cloudinary.com/documentation/security_best_practices

---

**Disclaimer**: This is a security assessment for educational and defensive purposes. All vulnerabilities should be addressed before deploying to production. Regular security audits are recommended.
