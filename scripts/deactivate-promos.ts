/**
 * Deactivate All Promo Codes
 * Run: npx tsx scripts/deactivate-promos.ts
 */

import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import path from 'path'

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

console.log('Deactivating all promo codes...')

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing Supabase credentials!')
    process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
})

async function deactivatePromos() {
    try {
        const { error } = await supabase
            .from('promo_codes')
            .update({ active: false })
            .neq('active', true)

        if (error) {
            console.error('Error deactivating promos:', error)
            process.exit(1)
        }

        console.log('✅ All promo codes deactivated successfully!')
    } catch (error) {
        console.error('Error:', error)
        process.exit(1)
    }
}

deactivatePromos()
