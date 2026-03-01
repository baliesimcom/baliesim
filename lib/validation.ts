// Input validation utilities

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate Indonesian phone number (+62, 08-08, or 10-15 digits)
 */
export function isValidPhone(phone: string): boolean {
    const phoneRegex = /^(\+62|08|62)[0-9]{8,13}$/;
    return phoneRegex.test(phone.replace(/[-\s]/g, ''));
}

/**
 * Validate IMEI (15 digits)
 */
export function isValidIMEI(imei: string): boolean {
    const imeiRegex = /^\d{15}$/;
    return imeiRegex.test(imei);
}

/**
 * Validate flight number format (2 letters + 3-5 digits)
 */
export function isValidFlightNumber(flightNumber: string): boolean {
    const flightRegex = /^[A-Za-z]{2,3}\d{3,5}$/;
    return flightRegex.test(flightNumber.toUpperCase());
}

/**
 * Validate name (letters, spaces, hyphens, apostrophes, 2-100 chars)
 */
export function isValidName(name: string): boolean {
    const nameRegex = /^[a-zA-Z\u00C0-\u00FF\s\-']{2,100}$/;
    return nameRegex.test(name.trim());
}

/**
 * Sanitize string input
 */
export function sanitizeString(input: string): string {
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove < and >
        .replace(/['"]/g, "'") // Normalize quotes
        .substring(0, 1000); // Limit length
}

/**
 * Validate date string
 */
export function isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
}

/**
 * Validate order ID format (BALI-XXXXXXXXXXXXX-XXXXX)
 */
export function isValidOrderId(orderId: string): boolean {
    const orderIdRegex = /^BALI-\d{13,15}-[A-Z0-9]{5}$/;
    return orderIdRegex.test(orderId);
}

/**
 * Validate file type
 */
export function isValidImageType(fileType: string): boolean {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    return allowedTypes.includes(fileType);
}

/**
 * Validate file size (in bytes)
 */
export function isValidFileSize(size: number, maxSizeMB: number = 5): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return size <= maxSizeBytes && size > 0;
}

/**
 * Validate promo code (3-20 alphanumeric characters)
 */
export function isValidPromoCode(code: string): boolean {
    const promoRegex = /^[A-Za-z0-9]{3,20}$/;
    return promoRegex.test(code);
}

/**
 * Validate discount percentage (0-100)
 */
export function isValidDiscount(discount: number): boolean {
    return !isNaN(discount) && discount >= 0 && discount <= 100;
}

/**
 * Sanitize URL
 */
export function sanitizeURL(url: string): string {
    try {
        const parsed = new URL(url);
        // Only allow http/https protocols
        if (!['http:', 'https:'].includes(parsed.protocol)) {
            return '';
        }
        return url;
    } catch {
        return '';
    }
}

/**
 * Common validation error messages
 */
export const VALIDATION_ERRORS = {
    EMAIL: 'Invalid email format',
    PHONE: 'Invalid phone number format (use +62, 08, or 62 followed by 8-13 digits)',
    IMEI: 'IMEI must be exactly 15 digits',
    FLIGHT: 'Invalid flight number format (e.g., GA123 or JT456)',
    NAME: 'Name must be 2-100 characters (letters only)',
    DATE: 'Invalid date format',
    ORDER_ID: 'Invalid order ID format',
    FILE_TYPE: 'Invalid file type. Only JPEG, PNG, and WebP are allowed',
    FILE_SIZE: (maxSize: number) => `File too large. Maximum size is ${maxSize}MB`,
    PROMO_CODE: 'Promo code must be 3-20 alphanumeric characters',
    DISCOUNT: 'Discount must be between 0 and 100 percent',
    URL: 'Invalid URL format',
} as const;
