# BaliESIM - Project Context for AI

## 📋 Project Overview

BaliESIM is a Next.js e-commerce website for selling eSIM cards to travelers visiting Bali. The site features product listings, promotional banners, and a responsive design optimized for mobile users.

**Status**: ✅ Development server running successfully at http://localhost:3000

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16.1.6 (Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Vercel (ready)

---

## 📁 Project Structure

```
webplan/
├── app/
│   ├── layout.tsx          # Root layout with CountdownBanner, Navbar, Footer
│   ├── page.tsx            # Homepage with all sections
│   └── globals.css         # Global styles
├── components/
│   ├── CountdownBanner.tsx # Top promo banner with countdown
│   ├── Navbar.tsx          # Navigation (mobile + desktop)
│   ├── Hero.tsx            # Hero section
│   ├── ProductGrid.tsx     # Product listings
│   ├── ProductCard.tsx     # Individual product card
│   ├── HowItWorks.tsx      # How it works section
│   ├── WhyBaliESIM.tsx     # Why choose us section
│   ├── Reviews.tsx         # Customer reviews
│   ├── FAQ.tsx             # FAQ section
│   ├── Newsletter.tsx      # Newsletter signup
│   ├── PromoSection.tsx    # Special promo section
│   ├── FloatingWhatsApp.tsx # WhatsApp floating button
│   └── TrustBadges.tsx     # Trust badges
├── data/
│   ├── promo.tsx           # Promo configuration (Context Provider)
│   └── promoCodes.ts       # Promo code validation logic
├── middleware.ts           # Admin route protection
└── public/                 # Static assets
```

---

## ⚙️ Development Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

---

## 🎨 Key Components

### Promo System
- **Active promo**: `BALI2026` - 5% off (ends: 2026-03-01)
- **Config location**: `data/promo.tsx` (line 11: `active: true/false`)
- Two promo banners:
  - `CountdownBanner` - Top fixed banner in layout
  - `PromoBanner` - Legacy component (removed from homepage)

### Responsive Design Notes
- **Navbar offset**: When promo banner is visible:
  - Mobile: `top-[120px]` (adjusted for taller banner on mobile)
  - Desktop/tablet: `top-[68px]`
- Z-index levels:
  - CountdownBanner: `z-[60]`
  - Navbar: `z-50`

---

## ⚠️ Known Issues / Warnings

1. **Middleware Deprecation Warning**:
   - Warning: `The "middleware" file convention is deprecated. Please use "proxy" instead.`
   - Status: Non-blocking - middleware still works correctly
   - Location: `middleware.ts`

2. **Next.js 16 Changes**:
   - Using Turbopack (default in Next.js 16)

---

## 🚦 Important Notes

### Running the Dev Server
- Port 3000 may be in use if previous process wasn't killed
- Kill process: `lsof -ti:3000 | xargs kill -9`
- Remove lock file: `rm -rf .next/dev/lock`

### Promo Banner Behavior
- Promo banner only shows when `active: true` in `data/promo.tsx`
- User can dismiss banner (stored in localStorage)
- Countdown timer updates every second

---

## 📝 Environment Variables

```env
# Admin password for protected routes
ADMIN_PASSWORD=your_admin_password_here
```

---

## 🔐 Admin Routes

- `/admin/*` - Protected by admin password
- `/admin/login` - Login page (not protected)
- `/api/admin/*` - API routes handle their own auth

---

## 🎯 Current State (As of 2026-02-28)

✅ Development server running successfully
✅ Promo system active with countdown
✅ Mobile responsiveness fixed (banner/navbar no longer overlap)
✅ Duplicate PromoBanner removed from homepage

---

## 📞 Contact / Support

For any questions or issues, refer to this document for project context.
