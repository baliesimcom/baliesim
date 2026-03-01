/**
 * Migration Script: Google Sheets → Supabase
 *
 * Run: npx tsx scripts/migrate-data.ts
 */

import path from 'path'
import dotenv from 'dotenv'

// Load environment variables FIRST before any other imports
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

import { createClient } from '@supabase/supabase-js'
import { getAllOrders, getAllReviews } from '../lib/googleSheets'

// Get Supabase credentials from environment
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

console.log('Environment check:')
console.log('SUPABASE_URL:', SUPABASE_URL ? 'Set ✓' : 'Missing ✗')
console.log('SUPABASE_SERVICE_ROLE_KEY:', SUPABASE_SERVICE_ROLE_KEY ? 'Set ✓' : 'Missing ✗')

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('\n❌ Missing Supabase credentials!')
    console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local')
    process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

// =====================================================
// Migrate Orders
// =====================================================
async function migrateOrders() {
    console.log('\n=== Migrating Orders ===')

    try {
        // Fetch orders from Google Sheets
        const orders = await getAllOrders()
        console.log(`Found ${orders.length} orders in Google Sheets`)

        let successCount = 0
        let skipCount = 0
        let errorCount = 0

        for (const order of orders) {
            try {
                // Check if order already exists
                const { data: existing } = await supabase
                    .from('orders')
                    .select('id')
                    .eq('order_id', order.orderId)
                    .maybeSingle()

                if (existing) {
                    console.log(`  ⏭️  Skipping ${order.orderId} (already exists)`)
                    skipCount++
                    continue
                }

                // Insert into Supabase
                const { error } = await supabase
                    .from('orders')
                    .insert([{
                        order_id: order.orderId,
                        date: order.date,
                        name: order.name,
                        email: order.email,
                        nationality: order.nationality,
                        whatsapp: order.whatsapp,
                        arrival_date: order.arrivalDate || null,
                        flight_number: order.flightNumber || null,
                        package_name: order.packageName,
                        original_price: order.originalPrice,
                        discount: order.discount,
                        total_paid: order.totalPaid,
                        payment_status: order.paymentStatus,
                        midtrans_id: order.midtransId || null,
                        passport_url: order.passportUrl || null,
                        imei: order.imei,
                        qr_code_url: order.qrCodeUrl || null,
                        status: order.status || 'KYC Submitted'
                    }])

                if (error) {
                    console.error(`  ❌ Error inserting ${order.orderId}:`, error.message)
                    errorCount++
                } else {
                    console.log(`  ✅ Migrated ${order.orderId}`)
                    successCount++
                }
            } catch (err) {
                console.error(`  ❌ Error processing ${order.orderId}:`, err)
                errorCount++
            }

            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 100))
        }

        console.log(`\nOrders Migration Summary:`)
        console.log(`  ✅ Success: ${successCount}`)
        console.log(`  ⏭️  Skipped: ${skipCount}`)
        console.log(`  ❌ Errors: ${errorCount}`)

    } catch (error) {
        console.error('Error migrating orders:', error)
    }
}

// =====================================================
// Migrate Reviews
// =====================================================
async function migrateReviews() {
    console.log('\n=== Migrating Reviews ===')

    try {
        // Fetch reviews from Google Sheets
        const reviews = await getAllReviews()
        console.log(`Found ${reviews.length} reviews in Google Sheets`)

        let successCount = 0
        let skipCount = 0
        let errorCount = 0

        for (const review of reviews) {
            try {
                // Check if review already exists (by name + date + text)
                const { data: existing } = await supabase
                    .from('reviews')
                    .select('id')
                    .eq('name', review.name)
                    .eq('date', review.date)
                    .eq('text', review.text)
                    .maybeSingle()

                if (existing) {
                    console.log(`  ⏭️  Skipping review by ${review.name} (already exists)`)
                    skipCount++
                    continue
                }

                // Insert into Supabase
                const { error } = await supabase
                    .from('reviews')
                    .insert([{
                        name: review.name,
                        nationality: review.nationality,
                        rating: review.rating,
                        text: review.text,
                        date: review.date,
                        approved: true // Auto-approve existing reviews
                    }])

                if (error) {
                    console.error(`  ❌ Error inserting review by ${review.name}:`, error.message)
                    errorCount++
                } else {
                    console.log(`  ✅ Migrated review by ${review.name}`)
                    successCount++
                }
            } catch (err) {
                console.error(`  ❌ Error processing review:`, err)
                errorCount++
            }

            // Small delay
            await new Promise(resolve => setTimeout(resolve, 100))
        }

        console.log(`\nReviews Migration Summary:`)
        console.log(`  ✅ Success: ${successCount}`)
        console.log(`  ⏭️  Skipped: ${skipCount}`)
        console.log(`  ❌ Errors: ${errorCount}`)

    } catch (error) {
        console.error('Error migrating reviews:', error)
    }
}

// =====================================================
// Main Migration Function
// =====================================================
async function main() {
    console.log('╔════════════════════════════════════════════════╗')
    console.log('║  Google Sheets → Supabase Migration              ║')
    console.log('╚════════════════════════════════════════════════╝')

    // Check credentials
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        console.error('\n❌ Error: Missing Supabase credentials')
        console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables')
        process.exit(1)
    }

    console.log(`\nSupabase URL: ${SUPABASE_URL}`)
    console.log(`Supabase Project: ${SUPABASE_URL.split('//')[1].split('.')[0]}`)

    // Confirm before starting
    console.log('\n⚠️  This will migrate data from Google Sheets to Supabase')
    console.log('   Press Ctrl+C to cancel, or wait 5 seconds to continue...')

    await new Promise(resolve => setTimeout(resolve, 5000))

    // Run migrations
    await migrateOrders()
    await migrateReviews()

    console.log('\n╔════════════════════════════════════════════════╗')
    console.log('║  Migration Complete!                               ║')
    console.log('╚════════════════════════════════════════════════╝')
}

// Run migration
main().catch(console.error)
