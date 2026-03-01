/**
 * Set Admin Role for Supabase User
 * Run: npx tsx scripts/set-admin-role.ts
 *
 * This script sets the admin role for a user in Supabase
 * You need to provide the user email that you want to make admin
 */

import path from 'path'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

console.log('Supabase URL:', SUPABASE_URL ? 'Set ✓' : 'Missing ✗')
console.log('Service Role Key:', SUPABASE_SERVICE_ROLE_KEY ? 'Set ✓' : 'Missing ✗')

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('\n❌ Missing Supabase credentials!')
    console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local')
    process.exit(1)
}

// Create Supabase client with service role (for admin operations)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
        persistSession: false
    }
})

async function setAdminRole(userEmail: string) {
    console.log(`\n=== Setting admin role for ${userEmail} ===\n`)

    try {
        // First, get the user by email
        // We need to query auth.users which requires admin access
        // Since we're using service role, we can access it

        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()

        if (listError) {
            console.error('Error listing users:', listError)
            return false
        }

        console.log(`Found ${users.length} users`)

        // Find the user by email
        const user = users.find(u => u.email === userEmail)

        if (!user) {
            console.error(`❌ User with email "${userEmail}" not found`)
            console.log('\nAvailable users:')
            users.forEach((u, i) => {
                console.log(`  ${i + 1}. ${u.email} (ID: ${u.id})`)
            })
            return false
        }

        console.log(`✓ User found: ${user.email} (ID: ${user.id})`)

        // Check if already has admin role
        const currentRole = user.user_metadata?.role
        const currentIsAdmin = user.user_metadata?.isAdmin

        if (currentRole === 'admin' || currentIsAdmin) {
            console.log('ℹ️  User already has admin role')
            console.log('  Current role:', currentRole)
            console.log('  Is admin:', currentIsAdmin)
            return true
        }

        console.log('  Current user_metadata:', user.user_metadata)

        // Update user metadata with admin role
        const { error: updateError } = await supabase.auth.admin.updateUserById(
            user.id,
            {
                user_metadata: {
                    role: 'admin',
                    isAdmin: true,
                    admin_since: new Date().toISOString()
                }
            }
        )

        if (updateError) {
            console.error('❌ Error updating user:', updateError)
            return false
        }

        console.log('✓ Admin role set successfully!')
        console.log('  User ID:', user.id)
        console.log('  Email:', user.email)
        console.log('  New metadata:', {
            role: 'admin',
            isAdmin: true
        })

        // Also update the profiles table
        const { error: profileError } = await supabase
            .from('profiles')
            .update({ role: 'admin' })
            .eq('id', user.id)

        if (profileError) {
            console.error('⚠️  Warning: Could not update profiles table:', profileError)
            console.log('  (This is OK - user_metadata will be used for auth check)')
        } else {
            console.log('✓ Profiles table updated')
        }

        return true
    } catch (error) {
        console.error('❌ Error:', error)
        return false
    }
}

// Main function
async function main() {
    console.log('╔════════════════════════════════════════════════╗')
    console.log('║  Set Admin Role for Supabase User            ║')
    console.log('╚════════════════════════════════════════════════╝')

    // Get email from command line or use default
    const adminEmail = process.argv[2] || process.env.ADMIN_EMAIL || 'admin@baliesim.com'

    console.log(`\nSetting admin role for: ${adminEmail}`)
    console.log('(Or pass email as argument: npx tsx scripts/set-admin-role.ts <email>)')

    const success = await setAdminRole(adminEmail)

    if (success) {
        console.log('\n╔════════════════════════════════════════════════╗')
        console.log('║  ✅ Admin role set successfully!               ║')
        console.log('╚════════════════════════════════════════════════╝')
        console.log('\nYou can now login with this email and password.')
    } else {
        console.log('\n╔════════════════════════════════════════════════╗')
        console.log('║  ❌ Failed to set admin role                  ║')
        console.log('╚════════════════════════════════════════════════╝')
        process.exit(1)
    }
}

main().catch(console.error)
