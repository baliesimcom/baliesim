-- =====================================================
-- Bali eSIM - Supabase Database Schema
-- =====================================================

-- Enable UUID extension (already enabled by default in Supabase)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. Profiles table (extends auth.users)
-- =====================================================
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'admin', -- 'admin' or null
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- =====================================================
-- 2. Orders table
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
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
    status TEXT DEFAULT 'KYC Submitted', -- For admin workflow
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 3. Promo Codes table
-- =====================================================
CREATE TABLE IF NOT EXISTS promo_codes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    discount INTEGER NOT NULL CHECK (discount >= 0 AND discount <= 100),
    expires_at TIMESTAMPTZ,
    active BOOLEAN DEFAULT TRUE,
    max_uses INTEGER,
    use_count INTEGER DEFAULT 0,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Function to increment promo use count
CREATE OR REPLACE FUNCTION increment_promo_use(p_code TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE promo_codes
  SET use_count = use_count + 1
  WHERE code = p_code;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 4. Reviews table
-- =====================================================
CREATE TABLE IF NOT EXISTS reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    nationality TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    text TEXT NOT NULL,
    date TIMESTAMPTZ DEFAULT NOW(),
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 5. Site Config table
-- =====================================================
CREATE TABLE IF NOT EXISTS site_config (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- Indexes for performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(date DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);

CREATE INDEX IF NOT EXISTS idx_promo_codes_code ON promo_codes(code);
CREATE INDEX IF NOT EXISTS idx_promo_codes_active ON promo_codes(active) WHERE active = TRUE;
CREATE INDEX IF NOT EXISTS idx_promo_codes_expires ON promo_codes(expires_at);

CREATE INDEX IF NOT EXISTS idx_reviews_date ON reviews(date DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON reviews(approved) WHERE approved = TRUE;

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- =====================================================
-- Row Level Security (RLS) - Enable on all tables
-- =====================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- Profiles RLS Policies
-- =====================================================
-- Users can view own profile
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

-- Users can update own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- =====================================================
-- Orders RLS Policies
-- =====================================================
-- Admins can view all orders
CREATE POLICY "Admins can view all orders"
ON orders FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- Admins can create, update, delete orders
CREATE POLICY "Admins can manage orders"
ON orders FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- =====================================================
-- Promo Codes RLS Policies
-- =====================================================
-- Public can view active promo codes
CREATE POLICY "Public can view active promos"
ON promo_codes FOR SELECT
USING (active = TRUE);

-- Admins can manage promo codes
CREATE POLICY "Admins can manage promo codes"
ON promo_codes FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- =====================================================
-- Reviews RLS Policies
-- =====================================================
-- Public can view approved reviews
CREATE POLICY "Public can view approved reviews"
ON reviews FOR SELECT
USING (approved = TRUE);

-- Admins can manage reviews
CREATE POLICY "Admins can manage reviews"
ON reviews FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- =====================================================
-- Site Config RLS Policies
-- =====================================================
-- Public can read config
CREATE POLICY "Public can read site config"
ON site_config FOR SELECT
USING (true);

-- Admins can manage config
CREATE POLICY "Admins can manage site config"
ON site_config FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
);

-- =====================================================
-- Initial Data
-- =====================================================

-- Insert default banner config
INSERT INTO site_config (key, value)
VALUES (
    'banner',
    '{
        "active": true,
        "code": "BADEK2026",
        "label": "Flash Sale Limited Time!!",
        "description": "Get amazing discounts on all our eSIM & SIM plans! Limited Time!",
        "discountPercent": 5,
        "endDate": "2026-03-01T23:59:59"
    }'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- Insert sample promo codes (optional - remove if not needed)
INSERT INTO promo_codes (code, discount, expires_at, active, max_uses, description)
VALUES
    ('BADEK2026', 5, '2026-12-31T23:59:59', TRUE, NULL, 'Special 5% discount for Bali eSIM'),
    ('WELCOME10', 10, '2026-06-30T23:59:59', TRUE, 100, 'Welcome discount for new customers')
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- Storage Bucket Setup (run in Supabase dashboard)
-- =====================================================
-- Create bucket: bali-esim
-- Enable public access for read operations
-- RLS policies:
--
-- CREATE POLICY "Public read access"
-- ON storage.objects FOR SELECT TO public
-- USING (bucket_id = 'bali-esim');
--
-- CREATE POLICY "Authenticated upload"
-- ON storage.objects FOR INSERT TO authenticated
-- WITH CHECK (bucket_id = 'bali-esim');
