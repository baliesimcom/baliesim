# Supabase Migration Checklist

## Phase 1: Setup (Day 1)
- [x] Buat Supabase project (supabase.com)
- [x] Catat database password
- [x] Tunggu project ready (1-2 menit)
- [x] Copy Project URL, anon key, dan service role key
- [x] Update `.env.local` dengan Supabase credentials

## Phase 2: Database Setup (Day 1)
- [ ] Jalankan SQL schema di Supabase SQL Editor
- [ ] Verify semua tables dibuat:
  - [ ] profiles
  - [ ] orders
  - [ ] promo_codes
  - [ ] reviews
  - [ ] site_config
- [ ] Verify RLS policies aktif
- [ ] Verify indexes dibuat
- [ ] Verify initial data (banner config, sample promos)

## Phase 3: Storage Setup (Day 1)
- [ ] Buat storage bucket: `bali-esim`
- [ ] Setup RLS policy: Public read access
- [ ] Setup RLS policy: Authenticated upload

## Phase 4: Admin User (Day 1)
- [ ] Buat admin user via Authentication → Users
- [ ] Set admin role di profiles table
- [ ] Test login dengan admin user

## Phase 5: Data Migration (Day 1)
- [x] Install tsx: `npm install -D tsx`
- [x] Jalankan migration: `npx tsx scripts/migrate-data.ts`
- [x] Verify orders migrated (6 orders)
- [x] Verify reviews migrated (7 reviews)
- [x] Check untuk errors

## Phase 6: Update API Routes (Day 2)
- [x] Update `app/api/admin/orders/route.ts`
- [x] Update `app/api/admin/orders/[orderId]/status/route.ts`
- [x] Update `app/api/admin/promo/route.ts`
- [x] Update `app/api/admin/promo/[code]/route.ts`
- [x] Update `app/api/admin/banner/route.ts`
- [x] Update `app/api/order/route.ts`
- [ ] Test semua API endpoints

## Phase 7: Update Admin Dashboard (Day 2)
- [x] Create `/api/promo/public` endpoint for client access
- [x] Update `components/PromoSection.tsx` to use API
- [x] Update `app/promo/page.tsx` to use API
- [ ] Test Orders tab menampilkan data
- [ ] Test Promo Codes tab menampilkan data
- [ ] Test Banner Countdown tab menampilkan data

## Phase 8: Update Authentication (Day 2-3)
- [x] Create `lib/auth-supabase.ts` for Supabase Auth helpers
- [x] Update `app/admin/login/page.tsx` untuk Supabase Auth (email + password)
- [x] Update `app/api/admin/login/route.ts` untuk Supabase Auth
- [x] Update `middleware.ts` untuk validate Supabase JWT
- [x] Create `/api/admin/logout/route.ts`
- [x] Set admin role untuk user di Supabase (admin@baliesim.com)
- [ ] Test login flow
- [ ] Test logout flow
- [ ] Verify admin only bisa akses protected routes

## Phase 9: Testing (Day 3)
- [ ] Test new order creation
- [ ] Test order status update
- [ ] Test promo code validation
- [ ] Test banner config update
- [ ] Test review submission
- [ ] Test file upload (passport, QR code)

## Phase 10: Deployment (Day 3-4)
- [ ] Update environment variables di Vercel
- [ ] Deploy ke production
- [ ] Verify production database connection
- [ ] Run production test
- [ ] Monitor untuk errors

## Post-Migration
- [ ] Backup production database
- [ ] Set up regular backups
- [ ] Remove dual-write code (Google Sheets fallback)
- [ ] Update documentation
- [ ] Train team on new system

---

## Notes

**Project URL**: ________________________

**Project ID**: ________________________

**Database Password**: ________________________

**Anon Key**: ________________________

**Service Role Key**: ________________________

**Admin Email**: ________________________

**Admin Password**: ________________________
