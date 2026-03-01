/**
 * Manual Migration: Orders from Google Sheets to Supabase
 * Run: npx tsx scripts/migrate-orders-manual.ts
 *
 * Note: First export your Google Sheets to CSV, then run this script
 */

import path from 'path'
import dotenv from 'dotenv'
import fs from 'fs'
import { createClient } from '@supabase/supabase-js'

// Load environment variables FIRST
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

console.log('Supabase URL:', SUPABASE_URL)
console.log('Service Role Key:', SUPABASE_SERVICE_ROLE_KEY ? 'Set ✓' : 'Missing ✗')

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Missing Supabase credentials!')
    process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

interface OrderData {
    order_id: string
    date: string
    name: string
    email: string
    nationality: string
    whatsapp: string
    arrival_date: string
    flight_number: string
    package_name: string
    original_price: number
    discount: number
    total_paid: number
    payment_status: string
    midtrans_id: string
    passport_url: string
    imei: string
    qr_code_url: string
    status: string
}

// =====================================================
// Function to parse CSV from Google Sheets export
// =====================================================
function parseCSV(csvContent: string): OrderData[] {
    const lines = csvContent.trim().split('\n')
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))

    console.log('Headers:', headers.slice(0, 10), '...')

    const orders: OrderData[] = []

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, '').replace(/""/g, '"'))

        if (values.length < 17) continue

        // Map columns to OrderData interface
        // Assuming column order from googleSheets.ts:
        // Order ID, Date, Name, Email, Nationality, WhatsApp, Arrival Date,
        // Flight Number, Package, Original Price, Discount, Total Paid,
        // Payment Status, Midtrans ID, Passport Photo, IMEI, QR Code, Status
        const order: OrderData = {
            order_id: values[0] || '',
            date: values[1] || '',
            name: values[2] || '',
            email: values[3] || '',
            nationality: values[4] || '',
            whatsapp: values[5] || '',
            arrival_date: values[6] || '',
            flight_number: values[7] || '',
            package_name: values[8] || '',
            original_price: parseFloat(values[9]) || 0,
            discount: parseFloat(values[10]) || 0,
            total_paid: parseFloat(values[11]) || 0,
            payment_status: values[12] || 'PAID',
            midtrans_id: values[13] || '',
            passport_url: values[14] || '',
            imei: values[15] || '',
            qr_code_url: values[16] || '',
            status: values[17] || 'KYC Submitted'
        }

        // Skip if no order ID
        if (!order.order_id) continue

        orders.push(order)
    }

    return orders
}

// =====================================================
// Import orders to Supabase
// =====================================================
async function importOrdersToSupabase(orders: OrderData[]) {
    console.log(`\n=== Importing ${orders.length} orders to Supabase ===\n`)

    let successCount = 0
    let skipCount = 0
    let errorCount = 0

    for (const order of orders) {
        try {
            // Check if already exists
            const { data: existing } = await supabase
                .from('orders')
                .select('id')
                .eq('order_id', order.order_id)
                .maybeSingle()

            if (existing) {
                console.log(`  ⏭️  Skipping ${order.order_id} (already exists)`)
                skipCount++
                continue
            }

            // Insert
            const { error } = await supabase
                .from('orders')
                .insert([order])

            if (error) {
                console.error(`  ❌ Error inserting ${order.order_id}:`, error.message)
                errorCount++
            } else {
                console.log(`  ✅ Imported ${order.order_id}`)
                successCount++
            }
        } catch (err) {
            console.error(`  ❌ Error processing ${order.order_id}:`, err)
            errorCount++
        }

        // Small delay
        await new Promise(resolve => setTimeout(resolve, 100))
    }

    console.log(`\nImport Summary:`)
    console.log(`  ✅ Success: ${successCount}`)
    console.log(`  ⏭️  Skipped: ${skipCount}`)
    console.log(`  ❌ Errors: ${errorCount}`)
}

// =====================================================
// Main
// =====================================================
async function main() {
    console.log('╔════════════════════════════════════════════════╗')
    console.log('║  Orders CSV → Supabase Migration                ║')
    console.log('╚════════════════════════════════════════════════╝')

    const csvPath = path.join(process.cwd(), 'orders-export.csv')

    if (!fs.existsSync(csvPath)) {
        console.error(`\n❌ CSV file not found: ${csvPath}`)
        console.log('\nPlease export your Google Sheet as CSV:')
        console.log('1. Open your Google Sheet')
        console.log('2. File → Download → Comma-separated values (.csv)')
        console.log('3. Save as "orders-export.csv" in project root')
        console.log('4. Run this script again\n')
        process.exit(1)
    }

    console.log(`Reading CSV: ${csvPath}`)
    const csvContent = fs.readFileSync(csvPath, 'utf-8')

    const orders = parseCSV(csvContent)
    console.log(`Parsed ${orders.length} orders from CSV`)

    if (orders.length === 0) {
        console.error('\n❌ No orders found in CSV')
        process.exit(1)
    }

    await importOrdersToSupabase(orders)
}

main().catch(console.error)
