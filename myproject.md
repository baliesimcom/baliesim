# BalieSIM — Project Documentation

## Overview

**BalieSIM** is a SIM/eSIM e-commerce platform for tourists visiting Bali, Indonesia. The platform offers 8 prepaid data packages (eSIM & Physical SIM) with an integrated customer order flow, KYC identity verification, customer reviews, additional static pages, and a configurable countdown discount system.

- **Tech Stack:** Next.js (App Router), Tailwind CSS, TypeScript
- **Font:** Inter (Google Fonts)
- **Brand Color:** Orange (`#f97316`)
- **Currency:** IDR (Rupiah)

---

## Project Structure

```
webplan/
├── app/
│   ├── layout.tsx           ← Root layout, SEO, PromoProvider + CountdownBanner
│   ├── page.tsx             ← Landing page (all sections composed)
│   ├── globals.css          ← Tailwind + custom animations
│   ├── about/page.tsx       ← About Us page
│   ├── terms/page.tsx       ← Terms & Conditions page
│   ├── privacy/page.tsx     ← Privacy Policy page
│   ├── contact/page.tsx     ← Contact form page
│   └── favicon.ico
├── components/
│   ├── Navbar.tsx           ← Sticky glassmorphism navbar + mobile menu
│   ├── Hero.tsx             ← Animated hero with phone mockup
│   ├── HowItWorks.tsx       ← 3-step process flow
│   ├── ProductCard.tsx      ← Product card with badges & specs
│   ├── ProductGrid.tsx      ← Filterable grid + Order/KYC flow controller
│   ├── FilterTabs.tsx       ← All / eSIM / Physical SIM tabs
│   ├── OrderForm.tsx        ← Customer data form + promo discount at checkout
│   ├── KYCForm.tsx          ← Post-payment passport upload + IMEI
│   ├── Reviews.tsx          ← Customer reviews (4★/5★ only) + submit form
│   ├── CountdownBanner.tsx  ← Fixed countdown timer banner (dismissible)
│   ├── PageLayout.tsx       ← Shared layout for static pages
│   ├── WhyBalieSIM.tsx      ← 6 trust/feature benefit cards
│   ├── FAQ.tsx              ← 6-question accordion
│   ├── Newsletter.tsx       ← Email signup CTA
│   └── Footer.tsx           ← 4-column footer with links to /about, /terms, etc.
├── data/
│   ├── products.ts          ← 8 product packages + formatIDR helper
│   └── promo.tsx            ← Promo config (active/inactive, discount %, code, end date)
├── public/                  ← Static assets
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

---

## Product Packages (8 Total)

| # | Name | Type | Data | Duration | Price (IDR) | Badge |
|---|------|------|------|----------|-------------|-------|
| 1 | Tourist Starter | eSIM | 5 GB | 7 Days | Rp 79.000 | — |
| 2 | Bali Explorer | eSIM | 10 GB | 15 Days | Rp 139.000 | Best Seller |
| 3 | Nomad Pro | eSIM | 25 GB | 30 Days | Rp 309.000 | For Nomads |
| 4 | Surfer Pack | eSIM | 18 GB | 30 Days | Rp 229.000 | Popular |
| 5 | Airport Express | Physical | 3 GB | 5 Days | Rp 109.000 | Quick Start |
| 6 | Island Hopper | Physical | 8 GB | 14 Days | Rp 199.000 | — |
| 7 | Family Bundle | Physical | 15 GB | 30 Days | Rp 349.000 | Best Value |
| 8 | Ultra Unlimited | eSIM | 50 GB | 30 Days | Rp 539.000 | Premium |

---

## User Flow

```
Landing Page
    │
    ├── Hero → CTA "Browse Plans"
    ├── How It Works (3 steps)
    ├── Choose Your Plan (filter + 8 cards)
    │       │
    │       └── Click "Add to Cart"
    │               │
    │               ▼
    │       ┌─────────────────────┐
    │       │   ORDER FORM        │
    │       │                     │
    │       │  Selected Package   │
    │       │  [Change Package]   │
    │       │                     │
    │       │  Full Name *        │
    │       │  Email *            │
    │       │  Nationality *      │
    │       │  WhatsApp (opt)     │
    │       │  Arrival Date *     │
    │       │  Flight Number *    │
    │       │                     │
    │       │  [Proceed to Pay]   │
    │       └─────────┬───────────┘
    │                 │
    │                 ▼
    │       ┌─────────────────────┐
    │       │ PAYMENT CONFIRMED   │
    │       │ 💳                  │
    │       │ Order Summary       │
    │       │                     │
    │       │ [Proceed to         │
    │       │  Verification →]    │
    │       └─────────┬───────────┘
    │                 │
    │                 ▼
    │       ┌─────────────────────┐
    │       │ KYC VERIFICATION    │
    │       │ Step: 1✓ 2✓ 3●     │
    │       │                     │
    │       │ Why do we need this?│
    │       │ • Gov Regulation    │
    │       │ • Faster Activation │
    │       │ • Data is Safe      │
    │       │                     │
    │       │ 📸 Passport Upload  │
    │       │ 📱 IMEI Number      │
    │       │  └ How to find IMEI │
    │       │    *#06# / Settings │
    │       │                     │
    │       │ [Complete ✓]        │
    │       └─────────┬───────────┘
    │                 │
    │                 ▼
    │       ┌─────────────────────┐
    │       │ 🎉 DONE!           │
    │       │ QR code sent to     │
    │       │ email (eSIM) or     │
    │       │ pickup confirmed    │
    │       └─────────────────────┘
    │
    ├── Customer Reviews (4★ & 5★ displayed)
    ├── Why Choose BalieSIM (6 features)
    ├── FAQ Accordion (6 questions)
    ├── Newsletter Signup
    └── Footer (links to /about, /terms, /privacy, /contact)
```

---

## Landing Page Sections

### 1. Navbar
- Sticky with glass-morphism backdrop blur
- Brand logo + nav links (Plans, How It Works, FAQ)
- Orange CTA button "Get Your SIM"
- Mobile: hamburger menu with slide-in panel

### 2. Hero
- Animated gradient background (orange tones)
- Value proposition heading
- Two CTA buttons: "Browse Plans" + "How It Works"
- Trust badges (50K+ customers, 4.9★ rating, Instant delivery)
- Floating phone mockup with decorative elements

### 3. How It Works
- 3-step numbered flow: Choose Plan → Pay Securely → Scan & Connect
- Connecting lines between steps
- Icons + descriptions

### 4. Choose Your Plan
- Filter tabs: All | eSIM | Physical SIM
- 4-column responsive product grid
- Each card shows: emoji, name, type badge, description, data/duration/speed/network specs, price in IDR, "Add to Cart" button
- Smooth animation on filter change

### 5. Order Form (Modal)
- Displays selected package with badge, specs, price
- "Change Package" button (scrolls back to plans)
- Form fields: Name*, Email*, Nationality* (dropdown), WhatsApp, Arrival Date*, Flight Number*
- Order summary with subtotal, processing fee (free), total
- "Proceed to Pay" button with loading state
- Trust signals: Secure Checkout, Money-Back Guarantee

### 6. Payment Confirmed
- 💳 Credit card icon
- Order summary recap
- "Proceed to Verification →" button
- Note: "Required by Indonesian telecom regulation"

### 7. KYC Verification (Modal)
- Progress stepper: Order ✓ → Payment ✓ → Verify (active)
- **Why do we need this?** amber banner:
  - 🏛️ Government Regulation (Permenkominfo No. 14/2017)
  - ⚡ Faster Activation (pre-submit = instant connect on arrival)
  - 🔒 Your Data is Safe (encrypted, never shared)
- **Passport Photo**: drag-and-drop upload, preview, file info, tips
- **IMEI Number**: 15-digit input with counter, expandable helper:
  - Dial `*#06#` (easiest)
  - iPhone: Settings → General → About → IMEI
  - Android: Settings → About Phone → IMEI Information
- Indonesian Telecom Regulation notice
- Submit button (disabled until passport + IMEI provided)
- Trust footer: 256-bit Encryption, GDPR Compliant, Auto-deleted 30 days

### 8. Verification Complete
- 🎉 Success confirmation
- Status checklist: Payment ✓, Passport ✓, IMEI ✓
- eSIM: "QR code sent to email within 5 minutes"
- Physical: "SIM card being prepared, pickup confirmed via email"

### 12. Customer Reviews
- Grid of customer reviews (only 4★ and 5★ displayed)
- Average rating calculation
- Submit review form: Name, Nationality (with flags), Star Rating, Review text
- Validated inputs with error states

### 13. Why Choose BalieSIM
- 6 feature cards: Instant Activation, Money-Back Guarantee, 24/7 Support, Best Coverage, Simple Setup, Airport Pickup

### 14. FAQ
- 6-question accordion with smooth expand/collapse
- WhatsApp support CTA

### 15. Newsletter
- Dark background CTA section
- Email input + subscribe button

### 16. Footer
- 4-column layout: Brand, Products, Support, Company
- Company links: About Us, Contact, Terms & Conditions, Privacy Policy
- Bottom bar: Terms of Service, Privacy Policy
- Social media icons + copyright

### 17. Countdown Discount Banner (Configurable)
- Fixed position at the top of the page (above navbar)
- Live countdown timer: Days : Hours : Min : Sec
- Shows promo code, discount percentage, "Shop Now" CTA
- Dismissible (X button), auto-hides when timer expires
- Discount applied at checkout in OrderForm (not on product cards)
- **Config:** `data/promo.tsx` → set `active`, `discountPercent`, `code`, `endDate`

---

## Additional Pages

| Page | Route | Description |
|------|-------|-------------|
| About Us | `/about` | Company story, mission, why-choose-us cards, stats, team |
| Terms & Conditions | `/terms` | 9 sections covering services, payments, KYC, refunds, liability |
| Privacy Policy | `/privacy` | 9 sections covering data collection, security, cookies, user rights |
| Contact | `/contact` | Contact info (WhatsApp, email, office, hours) + validated form |

---

## Development

### Run Locally
```bash
cd /Users/badekwong/Desktop/webplan
npm install
npm run dev
# Open http://localhost:3000
```

### Build for Production
```bash
npm run build
npm start
```

---

## Development Phases Completed

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Planning & wireframes | ✅ |
| 2 | Project setup (Next.js + Tailwind) | ✅ |
| 3 | Core layout & components | ✅ |
| 4 | Product selection page | ✅ |
| 5 | Additional sections (FAQ, etc.) | ✅ |
| 6 | Browser verification | ✅ |
| 7 | Customer order form | ✅ |
| 8 | Post-payment KYC verification | ✅ |
| 9 | Customer reviews section | ✅ |
| 10 | Additional pages (About, Terms, Privacy, Contact) | ✅ |
| 11 | Countdown discount system | ✅ |

---

## Future Roadmap

- [ ] **Payment Gateway** — Midtrans integration for real payments
- [ ] **Backend API** — NestJS/Node.js + PostgreSQL + Prisma
- [ ] **eSIM Delivery** — Automated QR code generation & email delivery
- [ ] **User Dashboard** — Order history, download QR codes
- [ ] **Admin Panel** — Order management, KYC review
- [ ] **WhatsApp Bot** — Automated customer support
- [ ] **Multi-language** — English + Bahasa Indonesia
- [ ] **SEO Landing Pages** — Per-destination pages for Google ranking
