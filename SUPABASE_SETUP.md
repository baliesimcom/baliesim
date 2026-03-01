# Setup Supabase Migration

## Langkah 1: Buat Project Supabase

1. Buka [supabase.com](https://supabase.com)
2. Sign up / Login
3. **Create New Project**:
   - **Name**: `bali-esim`
   - **Database Password**: (catat dan simpan!)
   - **Region**: Singapore (paling dekat Indonesia)
   - **Pricing Plan**: Free tier ($0)

4. Tunggu 1-2 menit sampai project ready

---

## Langkah 2: Dapatkan API Keys

1. Buka: **Settings** → **API**
2. Copy values berikut:

| Variable | Value dari Supabase | Contoh |
|----------|-------------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | `https://xxxxxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon/public key | `eyJhbGc...` |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key | `eyJhbGc...` |

**PENTING:** `service_role` key ini SECRET - jangan bagikan ke siapapun!

---

## Langkah 3: Update Environment Variables

Buka file `.env.local` dan update bagian Supabase:

```env
# =====================================================
# Supabase Configuration
# =====================================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# For migration script
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Langkah 4: Setup Database (Jalankan SQL)

### Opsi A: Via Supabase Dashboard (Recommended)

1. Buka: **SQL Editor** (ikon terminal di sidebar)
2. Buka file: `supabase/schema.sql`
3. Copy semua isi SQL file
4. Paste ke SQL Editor di Supabase
5. Klik **RUN** (atau Cmd/Ctrl + Enter)

### Opsi B: Via CLI (Advanced)

```bash
# Install Supabase CLI
brew install supabase/tap/supabase

# Link project
supabase link --project-ref your-project-id

# Push schema
supabase db push
```

---

## Langkah 5: Setup Storage Bucket

1. Buka: **Storage** (ikon database di sidebar)
2. Klik **New Bucket**
3. Isi form:
   - **Name**: `bali-esim`
   - **Public Bucket**: Uncheck (private)
4. Klik **Create Bucket**

### Setup RLS Policies untuk Storage

Klik bucket `bali-esim` → **Policies** → **New Policy**:

**Policy 1: Public Read Access**
- **Policy Name**: `Public read access`
- **Using**: `TO public`
- **Allowed Operation**: `SELECT`
- **Target role**: `public`
- **Policy Definition**:
  ```sql
  USING (bucket_id = 'bali-esim')
  ```

**Policy 2: Authenticated Upload**
- **Policy Name**: `Authenticated upload`
- **Using**: `TO authenticated`
- **Allowed Operation**: `INSERT`
- **Target role**: `authenticated`
- **Policy Definition**:
  ```sql
  USING (bucket_id = 'bali-esim')
  WITH CHECK (bucket_id = 'bali-esim')
  ```

---

## Langkah 6: Migrate Admin User

### Option A: Create via Supabase Dashboard

1. Buka: **Authentication** → **Users**
2. Klik **Add User** → **Create New User**
3. Isi:
   - **Email**: `admin@baliesim.com` (atau email admin kamu)
   - **Password**: (gunakan password kuat)
   - **Auto Confirm User**: ✅ Check
4. Klik **Create User**

### Option B: Create via SQL

Jalankan di SQL Editor:

```sql
-- Buat admin user
INSERT INTO auth.users (id, email, email_confirmed_at, created_at)
VALUES (
    gen_random_uuid(),
    'admin@baliesim.com',
    NOW(),
    NOW()
);

-- Set password (ganti 'your-secure-password')
UPDATE auth.users
SET encrypted_password = crypt('your-secure-password', gen_salt('bf'))
WHERE email = 'admin@baliesim.com';

-- Set admin role di profiles
INSERT INTO profiles (id, email, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'admin@baliesim.com';
```

---

## Langkah 7: Migrate Data dari Google Sheets

Jalankan script migration:

```bash
# Install tsx untuk menjalankan TypeScript
npm install -D tsx

# Jalankan migration
npx tsx scripts/migrate-data.ts
```

Script ini akan:
- ✅ Migrate semua orders dari Google Sheets
- ✅ Migrate semua reviews dari Google Sheets
- ⏭️ Skip data yang sudah ada (tidak duplicate)
- 📊 Tampilkan summary migration

---

## Langkah 8: Testing

### Test Database Connection

Buat test file: `scripts/test-connection.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function testConnection() {
  console.log('Testing Supabase connection...')

  // Test orders
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .limit(1)

  if (ordersError) {
    console.error('❌ Orders connection failed:', ordersError)
  } else {
    console.log('✅ Orders connected!', orders?.length, 'order(s)')
  }

  // Test promos
  const { data: promos, error: promosError } = await supabase
    .from('promo_codes')
    .select('*')
    .limit(1)

  if (promosError) {
    console.error('❌ Promos connection failed:', promosError)
  } else {
    console.log('✅ Promos connected!', promos?.length, 'promo(s)')
  }

  // Test reviews
  const { data: reviews, error: reviewsError } = await supabase
    .from('reviews')
    .select('*')
    .limit(1)

  if (reviewsError) {
    console.error('❌ Reviews connection failed:', reviewsError)
  } else {
    console.log('✅ Reviews connected!', reviews?.length, 'review(s)')
  }

  console.log('\n✅ All connections successful!')
}

testConnection()
```

Jalankan:
```bash
npx tsx scripts/test-connection.ts
```

---

## Langkah 9: Update API Routes (Next Step)

Setelah database ready, update API routes untuk menggunakan Supabase:

| File | Action |
|------|--------|
| `app/api/admin/orders/route.ts` | Replace googleSheets dengan lib/db/orders |
| `app/api/admin/orders/[orderId]/status/route.ts` | Update untuk Supabase |
| `app/api/admin/promo/route.ts` | Replace data/promoCodes dengan lib/db/promos |
| `app/api/admin/promo/[code]/route.ts` | Update untuk Supabase |
| `app/api/admin/banner/route.ts` | Replace file read/write dengan lib/db/config |
| `app/api/order/route.ts` | Update untuk menggunakan Supabase |

---

## Struktur File Baru

```
lib/
├── supabase/
│   ├── client.ts          # Supabase client (browser)
│   └── server.ts          # Supabase client (server)
└── db/
    ├── orders.ts           # Order CRUD
    ├── promos.ts           # Promo codes CRUD
    ├── reviews.ts          # Reviews CRUD
    └── config.ts          # Site config
```

---

## Troubleshooting

### Error: "relation does not exist"
**Solusi:** Jalankan SQL schema di **SQL Editor**

### Error: "new row violates row-level security policy"
**Solusi:** Cek RLS policies di **Database** → **Tables** → table yang error → **Policies**

### Error: "Connection refused"
**Solusi:** Cek environment variables di `.env.local`

### Error: "Service role key is invalid"
**Solusi:** Pastikan menggunakan `service_role` key, bukan `anon` key

---

## Next Steps

Setelah Supabase setup selesai:

1. ✅ Update API routes untuk menggunakan Supabase
2. ✅ Update admin login untuk menggunakan Supabase Auth
3. ✅ Test semua features
4. ✅ Deploy ke production

---

## Backup & Rollback

**Google Sheets** akan tetap ada sebagai backup selama masa migration:

```typescript
// Dual-write mode (untuk migration)
async function saveOrder(orderData: OrderData) {
  try {
    // Primary: Supabase
    await supabase.from('orders').insert(orderData)
  } catch (supabaseError) {
    console.error('Supabase error, falling back to Google Sheets:', supabaseError)
    // Fallback: Google Sheets
    await appendOrder(orderData)
  }
}
```

---

## Support

Jika ada masalah:
1. Cek logs di Supabase Dashboard
2. Cek SQL Editor untuk database issues
3. Review RLS policies
4. Cek environment variables
