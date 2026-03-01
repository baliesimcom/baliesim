# Supabase Migration Plan

## Overview

| Current System | Target (Supabase) |
|---------------|-------------------|
| Google Sheets | PostgreSQL Database |
| Custom cookie auth | Supabase Auth |
| Cloudinary | Supabase Storage (optional) |
| Nodemailer | Supabase Functions (email) |

---

## Phase 1: Database Schema Design

### Tables to Create

```sql
-- 1. Profiles table (extends auth.users)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'admin', -- 'admin' or null
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Orders table
CREATE TABLE orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id TEXT UNIQUE NOT NULL, -- e.g., "BALI-1772299049145-4P2SQ"
    date TIMESTAMPTZ DEFAULT NOW(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    nationality TEXT,
    whatsapp TEXT,
    arrival_date DATE,
    flight_number TEXT,
    package_name TEXT NOT NULL,
    original_price NUMERIC NOT NULL,
    discount NUMERIC DEFAULT 0,
    total_paid NUMERIC NOT NULL,
    payment_status TEXT DEFAULT 'PAID', -- PAID, KYC Submitted, Approved, Rejected
    midtrans_id TEXT,
    passport_url TEXT,
    imei TEXT NOT NULL,
    qr_code_url TEXT,
    status TEXT DEFAULT 'KYC Submitted' -- For admin workflow
);

-- 3. Promo Codes table
CREATE TABLE promo_codes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    discount INTEGER NOT NULL CHECK (discount >= 0 AND discount <= 100),
    expires_at TIMESTAMPTZ,
    active BOOLEAN DEFAULT TRUE,
    max_uses INTEGER,
    use_count INTEGER DEFAULT 0,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Reviews table
CREATE TABLE reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES orders(id),
    name TEXT NOT NULL,
    nationality TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    text TEXT NOT NULL,
    date TIMESTAMPTZ DEFAULT NOW(),
    approved BOOLEAN DEFAULT FALSE
);

-- 5. Banner/Config table
CREATE TABLE site_config (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_orders_date ON orders(date DESC);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_id ON orders(order_id);
CREATE INDEX idx_promo_codes_code ON promo_codes(code);
CREATE INDEX idx_promo_codes_active ON promo_codes(active);
CREATE INDEX idx_reviews_date ON reviews(date DESC);
```

### Initial Data for Site Config

```sql
INSERT INTO site_config (key, value) VALUES (
    'banner',
    '{
        "active": true,
        "code": "BADEK2026",
        "label": "Flash Sale Limited Time!!",
        "description": "Get amazing discounts on all our eSIM & SIM plans! Limited Time!",
        "discountPercent": 5,
        "endDate": "2026-03-01T23:59:59"
    }'::jsonb
);
```

---

## Phase 2: Authentication Migration

### Current Auth Flow
```
Login → Hash password → Set cookie → Middleware checks cookie
```

### New Supabase Auth Flow
```
Login → Supabase signIn → JWT token → Client stores session → Middleware validates JWT
```

### Files to Create/Modify

```
lib/supabase/
├── client.ts          # Supabase client for browser
├── server.ts          # Supabase client for server
└── admin.ts           # Admin-specific auth helpers

app/api/auth/
├── login/route.ts     # Use Supabase auth
└── logout/route.ts    # Clear session

middleware.ts          # Update to verify Supabase JWT
```

### Key Changes

| File | Action |
|------|--------|
| `lib/supabase/client.ts` | Create browser Supabase client |
| `lib/supabase/server.ts` | Create server Supabase client with service role |
| `middleware.ts` | Replace cookie check with JWT verification |
| `lib/auth.ts` | Deprecate (use Supabase auth) |
| `app/api/admin/login/route.ts` | Use Supabase signInWithPassword |
| `app/admin/login/page.tsx` | Update to use Supabase client |

---

## Phase 3: API Migration

### Google Sheets Functions → Supabase Queries

| Google Sheets Function | Supabase Equivalent |
|---------------------|---------------------|
| `getAllOrders()` | `supabase.from('orders').select('*').order('date', { ascending: false })` |
| `appendOrder()` | `supabase.from('orders').insert([...]).select()` |
| `updateOrderStatus()` | `supabase.from('orders').update({ status }).eq('order_id', id)` |
| `getAllReviews()` | `supabase.from('reviews').select('*').order('date', { ascending: false })` |
| `appendReview()` | `supabase.from('reviews').insert([...])` |
| `getPromoCodes()` | `supabase.from('promo_codes').select('*')` |
| `addPromoCode()` | `supabase.from('promo_codes').insert([...])` |
| `updatePromoCode()` | `supabase.from('promo_codes').update([...]).eq('code', code)` |
| `deletePromoCode()` | `supabase.from('promo_codes').delete().eq('code', code)` |
| `validatePromoCode()` | `supabase.from('promo_codes').select('*').eq('code', code).single()` |

### Files to Create/Modify

```
lib/db/
├── orders.ts         # Order CRUD operations
├── promos.ts         # Promo code operations
├── reviews.ts        # Review operations
└── config.ts        # Site config operations

app/api/admin/orders/route.ts         # Update to use Supabase
app/api/admin/orders/[orderId]/status/route.ts  # Update
app/api/admin/promo/route.ts         # Update
app/api/admin/promo/[code]/route.ts  # Update
app/api/admin/banner/route.ts         # Update
app/api/order/route.ts               # Update
```

---

## Phase 4: File Storage Migration (Optional)

### Current: Cloudinary → Target: Supabase Storage

### Storage Buckets to Create

```
bali-esim/
├── passports/       # Customer passport photos
└── qr-codes/       # Generated QR codes
```

### Files to Create/Modify

```
lib/storage.ts       # Upload/download helpers
app/api/upload/route.ts  # Handle file uploads
```

### Storage Policy (RLS)

```sql
-- Allow public read access for QR codes and passports
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'bali-esim');

-- Allow authenticated uploads
CREATE POLICY "Authenticated upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'bali-esim');
```

---

## Phase 5: Real-time Features (Bonus)

### Add Real-time Order Updates

```typescript
// In admin dashboard
supabase
  .channel('orders')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' },
    (payload) => {
      // Auto-refresh orders when new order comes in
      fetchOrders();
    })
  .subscribe();
```

### Files to Modify
- `app/admin/dashboard/page.tsx` - Add real-time subscription

---

## Phase 6: Migration Checklist

### Setup (1-2 days)
- [ ] Create Supabase project
- [ ] Get project URL and anon/service role keys
- [ ] Add environment variables (.env.local)
- [ ] Create database tables
- [ ] Set up Row Level Security (RLS)
- [ ] Create storage buckets

### Authentication (1-2 days)
- [ ] Create Supabase client files
- [ ] Update login flow
- [ ] Update middleware
- [ ] Test authentication
- [ ] Migrate admin users

### Database Operations (2-3 days)
- [ ] Create DB helper functions
- [ ] Update orders API
- [ ] Update promo codes API
- [ ] Update reviews API
- [ ] Update banner config API
- [ ] Test all API endpoints

### Data Migration (1 day)
- [ ] Export data from Google Sheets
- [ ] Import to Supabase
- [ ] Verify data integrity
- [ ] Test with real orders

### Storage (1 day, optional)
- [ ] Create Supabase Storage buckets
- [ ] Set up RLS policies
- [ ] Update upload functions
- [ ] Test file uploads

### Testing & Deployment (1-2 days)
- [ ] End-to-end testing
- [ ] Performance testing
- [ ] Deploy to production
- [ ] Monitor for errors
- [ ] Set up backups

---

## Phase 7: Rollback Plan

Keep Google Sheets as backup during migration:

```typescript
// Dual-write during migration period
async function saveOrder(orderData: OrderData) {
  // Primary: Supabase
  await supabase.from('orders').insert(orderData);

  // Backup: Google Sheets (remove after stable)
  await appendOrder(orderData); // Keep old function as backup
}
```

---

## Migration Timeline

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| 1. Database Setup | 1-2 days | None |
| 2. Authentication | 1-2 days | Phase 1 |
| 3. API Migration | 2-3 days | Phase 1, 2 |
| 4. Storage (optional) | 1 day | Phase 1 |
| 5. Real-time (bonus) | 0.5 day | Phase 3 |
| 6. Data Migration | 1 day | Phase 3 |
| 7. Testing & Deploy | 1-2 days | All phases |

**Total: 7-12 days** (5-10 business days)

---

## Quick Start Commands

```bash
# Install Supabase client
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs

# Add environment variables
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

-- Profiles: Only accessible by authenticated users
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- Orders: Admin can read/write all, users read/write own
CREATE POLICY "Admins can view all orders"
ON orders FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

CREATE POLICY "Admins can manage orders"
ON orders FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- Promo codes: Admins can manage
CREATE POLICY "Admins can manage promo codes"
ON promo_codes FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- Reviews: Public can view, admins can approve
CREATE POLICY "Public can view approved reviews"
ON reviews FOR SELECT
USING (approved = TRUE);

CREATE POLICY "Admins can manage reviews"
ON reviews FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- Site config: Admins can manage
CREATE POLICY "Admins can manage site config"
ON site_config FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);
```

---

## Example: lib/supabase/client.ts

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

## Example: lib/supabase/server.ts

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )
}

export async function createServiceClient() {
  // Use service role key for admin operations
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
  return supabase
}
```

## Example: lib/db/orders.ts

```typescript
import { supabase } from '@/lib/supabase/server'

export interface OrderData {
    orderId: string;
    date: string;
    name: string;
    email: string;
    nationality: string;
    whatsapp: string;
    arrivalDate: string;
    flightNumber: string;
    packageName: string;
    originalPrice: number;
    discount: number;
    totalPaid: number;
    paymentStatus: string;
    midtransId: string;
    passportUrl: string;
    imei: string;
    qrCodeUrl?: string;
}

export async function getAllOrders(): Promise<OrderData[]> {
    const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('date', { ascending: false })

    if (error) throw error
    return data || []
}

export async function appendOrder(order: OrderData) {
    const { data, error } = await supabase
        .from('orders')
        .insert([{
            order_id: order.orderId,
            date: order.date,
            name: order.name,
            email: order.email,
            nationality: order.nationality,
            whatsapp: order.whatsapp,
            arrival_date: order.arrivalDate,
            flight_number: order.flightNumber,
            package_name: order.packageName,
            original_price: order.originalPrice,
            discount: order.discount,
            total_paid: order.totalPaid,
            payment_status: order.paymentStatus,
            midtrans_id: order.midtransId,
            passport_url: order.passportUrl,
            imei: order.imei,
            qr_code_url: order.qrCodeUrl,
            status: 'KYC Submitted'
        }])
        .select()

    if (error) throw error
    return data?.[0]
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
    const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('order_id', orderId)

    if (error) throw error
}
```
