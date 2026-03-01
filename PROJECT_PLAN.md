# BaliESIM - Project Plan

## Project Overview
Bali eSIM ordering web application with admin dashboard for customer order management and KYC verification.

---

## Current Status - COMPLETED

### Core Features Implemented

#### 1. Customer Frontend
- ✅ Home page with eSIM package selection (3GB, 9GB, 13GB, SIM Card)
- ✅ Order form with customer details, flight info, and IMEI
- ✅ Midtrans payment integration (Sandbox & Production modes)
- ✅ Passport photo upload functionality
- ✅ Payment success/failed pages

#### 2. Backend API
- ✅ `/api/payment/midtrans` - Midtrans payment token generation
- ✅ `/api/order` - Order submission with file upload
- ✅ `/api/admin/orders` - Get all orders (GET) and update status (PATCH)

#### 3. Admin Dashboard
- ✅ Order list with filtering and pagination
- ✅ Order detail modal with all customer info
- ✅ Passport photo display
- ✅ QR code display
- ✅ Status update (Approve/Reject/Complete)
- ✅ Statistics dashboard (Total, Pending, Approved, Rejected)
- ✅ Real-time refresh functionality

#### 4. Integrations
- ✅ **Cloudinary** - Passport photos and QR code uploads
- ✅ **Google Sheets** - Order data storage
- ✅ **Midtrans** - Payment gateway
- ✅ **Nodemailer** - Email with QR code
- ✅ **qrcode** - QR code generation

#### 5. Bug Fixes
- ✅ Cloudinary API key configuration issue
- ✅ Cloudinary upload timeout (changed to base64 upload)
- ✅ Date format "Invalid date" in admin dashboard
- ✅ Google Sheets cell character limit (50,000 chars) - switched to Cloudinary URLs

---

## Known Issues

### Minor Issues
- Email sending not fully tested (EMAIL_USER/EMAIL_PASS may need configuration)
- No error retry mechanism for Cloudinary uploads
- No order search/filter in admin dashboard
- No bulk actions (approve multiple orders)

---

## Future Enhancements - PRIORITY

### High Priority
1. **Email Configuration**
   - Test and verify email sending works
   - Add email template for order status updates (Approved/Rejected)
   - Add email notification to admin when new order comes in

2. **Admin Dashboard Improvements**
   - Add search/filter by order ID, customer name, email
   - Add date range filter
   - Add export to CSV functionality
   - Add bulk approve/reject actions

3. **Order Status Notifications**
   - WhatsApp notification integration (WhatsApp Business API)
   - SMS notification for order status changes

### Medium Priority
4. **Security**
   - Add admin authentication (password protected admin page)
   - Add rate limiting to prevent abuse
   - Add input validation and sanitization
   - Add CSRF protection

5. **User Experience**
   - Add order tracking page for customers
   - Add order history for logged-in customers
   - Add customer portal (login with email)

6. **Payment Enhancements**
   - Add multiple payment methods (QRIS, Bank Transfer, etc.)
   - Add payment retry for failed transactions
   - Add automatic refund for rejected orders

### Low Priority
7. **Reporting**
   - Sales report dashboard
   - Monthly revenue tracking
   - Popular package statistics
   - Customer analytics

8. **Mobile App**
   - Consider React Native or Flutter mobile app
   - Push notifications for order updates

9. **Integration**
   - Integrate with local telecom providers for eSIM activation
   - Automatic eSIM provisioning after approval
   - Integration with airline systems for flight verification

---

## Technical Debt

1. **Error Handling**
   - Improve error messages for users
   - Add proper error logging
   - Add error tracking (Sentry, etc.)

2. **Testing**
   - Add unit tests for API endpoints
   - Add integration tests
   - Add E2E tests with Playwright

3. **Code Quality**
   - Add TypeScript strict mode
   - Add ESLint/Prettier configuration
   - Add code documentation

4. **Performance**
   - Add caching for admin dashboard
   - Optimize image uploads (compression)
   - Add lazy loading for images

---

## Deployment Checklist

### Before Production
- [ ] Change MIDTRANS_ENVIRONMENT to `production`
- [ ] Update MIDTRANS_REDIRECT_URL to production URL
- [ ] Update MIDTRANS_REDIRECT_FAILURE to production URL
- [ ] Set MIDTRANS_MOCK to `false`
- [ ] Verify all Cloudinary credentials are production-ready
- [ ] Set up production Google Sheets
- [ ] Configure production email settings
- [ ] Add admin authentication
- [ ] Set up monitoring/error tracking
- [ ] Test full order flow end-to-end
- [ ] Test admin dashboard functionality
- [ ] Test payment flow (success & failure scenarios)
- [ ] Test file upload limits
- [ ] Set up database backup for Google Sheets

### Deployment Platforms
- **Vercel** - Recommended for Next.js
- **Railway** - Alternative with database support
- **DigitalOcean** - Full control VPS

---

## Configuration Files Reference

### Environment Variables (.env.local)
```
# Midtrans
MIDTRANS_ENVIRONMENT=sandbox|production
MIDTRANS_SERVER_KEY=xxxxx
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=xxxxx
MIDTRANS_REDIRECT_URL=xxxxx
MIDTRANS_REDIRECT_FAILURE=xxxxx
MIDTRANS_MOCK=false

# Google Sheets
GOOGLE_SHEET_ID=xxxxx
GOOGLE_SERVICE_ACCOUNT_JSON={...}

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=xxxxx
NEXT_PUBLIC_CLOUDINARY_API_KEY=xxxxx
NEXT_PUBLIC_CLOUDINARY_API_SECRET=xxxxx

# Email (Optional)
EMAIL_USER=xxxxx
EMAIL_PASS=xxxxx
```

### Folder Structure
```
webplan/
├── app/
│   ├── api/
│   │   ├── payment/
│   │   │   └── midtrans/
│   │   ├── order/
│   │   │   └── route.ts
│   │   └── admin/
│   │       └── orders/
│   │           └── route.ts
│   ├── admin/
│   │   └── page.tsx
│   ├── order/
│   │   └── page.tsx
│   ├── payment/
│   │   ├── success/
│   │   │   └── page.tsx
│   │   └── failed/
│   │       └── page.tsx
│   └── page.tsx
├── lib/
│   ├── email.ts
│   ├── googleSheets.ts
│   └── midtrans.ts
├── components/
│   └── ... (reusable components)
├── .env.local
├── package.json
├── tsconfig.json
└── README.md
```

---

## Quick Start for New Developer

1. Clone the repository
2. Run `npm install`
3. Create `.env.local` with required credentials
4. Run `npm run dev`
5. Visit `http://localhost:3000` for customer view
6. Visit `http://localhost:3000/admin` for admin dashboard

---

## Contact & Resources

- **Cloudinary Docs**: https://cloudinary.com/documentation
- **Midtrans Docs**: https://docs.midtrans.com
- **Google Sheets API**: https://developers.google.com/sheets/api
- **Next.js Docs**: https://nextjs.org/docs
