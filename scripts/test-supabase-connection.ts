/**
 * Test Supabase Connection & Data
 * Run: npx tsx scripts/test-supabase-connection.ts
 */

import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import path from 'path'

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

console.log('╔══════════════════════════════════════════════╗')
console.log('║  Supabase Connection Test                   ║')
console.log('╚══════════════════════════════════════════════╝\n')

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Missing Supabase credentials!')
    process.exit(1)
}

// Create Supabase client with service role
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
})

async function testConnection() {
    console.log('1. Testing Database Connection...')

    try {
        // Test orders table
        const { data: orders, error: ordersError } = await supabase
            .from('orders')
            .select('count')
            .single()

        if (ordersError) throw ordersError
        console.log(`   ✅ Orders Table: ${orders.count} records`)

        // Test promo_codes table
        const { data: promos, error: promosError } = await supabase
            .from('promo_codes')
            .select('count')
            .single()

        if (promosError) throw promosError
        console.log(`   ✅ Promo Codes Table: ${promos.count} records`)

        // Test reviews table
        const { data: reviews, error: reviewsError } = await supabase
            .from('reviews')
            .select('count')
            .single()

        if (reviewsError) throw reviewsError
        console.log(`   ✅ Reviews Table: ${reviews.count} records`)

        // Test site_config table
        const { data: config, error: configError } = await supabase
            .from('site_config')
            .select('count')
            .single()

        if (configError) throw configError
        console.log(`   ✅ Site Config Table: ${config.count} records`)

        console.log('\n2. Testing Sample Data...')

        // Get sample orders
        const { data: sampleOrders } = await supabase
            .from('orders')
            .select('order_id, name, email, total_paid, status')
            .limit(3)

        if (sampleOrders && sampleOrders.length > 0) {
            console.log(`   ✅ Sample Orders (${sampleOrders.length}):`)
            sampleOrders.forEach((o, i) => {
                console.log(`      ${i + 1}. ${o.order_id} - ${o.name} (${o.email})`)
            })
        } else {
            console.log('   ⚠️  No orders found')
        }

        // Get sample promos
        const { data: samplePromos } = await supabase
            .from('promo_codes')
            .select('code, discount, description, active')
            .limit(3)

        if (samplePromos && samplePromos.length > 0) {
            console.log(`\n   ✅ Sample Promos (${samplePromos.length}):`)
            samplePromos.forEach((p, i) => {
                console.log(`      ${i + 1}. ${p.code} - ${p.discount}% - ${p.description}`)
            })
        } else {
            console.log('\n   ⚠️  No promos found')
        }

        // Get banner config
        const { data: bannerConfig } = await supabase
            .from('site_config')
            .select('value')
            .eq('key', 'banner')
            .single()

        if (bannerConfig && bannerConfig.value) {
            console.log(`\n   ✅ Banner Config:`)
            const banner = bannerConfig.value as any
            console.log(`      Active: ${banner.active}`)
            console.log(`      Code: ${banner.code}`)
            console.log(`      Label: ${banner.label}`)
            console.log(`      Discount: ${banner.discountPercent}%`)
        } else {
            console.log('\n   ⚠️  Banner config not found')
        }

        console.log('\n╔══════════════════════════════════════════════╗')
        console.log('║  ✅ All Tests Passed!                       ║')
        console.log('╚══════════════════════════════════════════════╝')

    } catch (error) {
        console.error('\n❌ Test Failed:', error)
        console.log('\nPlease check:')
        console.log('  - Supabase URL is correct')
        console.log('  - Service Role Key is correct')
        console.log('  - Tables exist in database')
        process.exit(1)
    }
}

testConnection()
