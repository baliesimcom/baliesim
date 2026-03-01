/**
 * Run SQL Schema Script via Supabase REST API
 * Run: npx tsx scripts/run-schema.ts
 */

import fs from 'fs'
import path from 'path'

// Get environment variables
const SUPABASE_URL = process.env.SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function runSQLSchema() {
    console.log('╔════════════════════════════════════════════════╗')
    console.log('║  Running SQL Schema on Supabase                  ║')
    console.log('╚════════════════════════════════════════════════╝\n')

    // Read SQL schema file
    const schemaPath = path.join(process.cwd(), 'supabase/schema.sql')
    const sqlContent = fs.readFileSync(schemaPath, 'utf-8')

    console.log(`SQL schema file loaded: ${schemaPath}`)
    console.log(`SQL size: ${sqlContent.length} characters\n`)

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/execute_sql`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_SERVICE_ROLE_KEY,
                'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            },
            body: JSON.stringify({ sql: sqlContent }),
        })

        if (!response.ok) {
            const error = await response.text()
            console.error(`❌ Error running SQL schema: ${response.status} ${response.statusText}`)
            console.error(error)
            return
        }

        const result = await response.json()
        console.log('✅ SQL schema executed successfully!')

        if (result) {
            console.log('\nResult:', result)
        }

        // Verify tables were created
        console.log('\n=== Verifying Tables ===')
        await verifyTables()

    } catch (error) {
        console.error('❌ Error:', error)
    }
}

async function verifyTables() {
    const tables = ['profiles', 'orders', 'promo_codes', 'reviews', 'site_config']

    for (const table of tables) {
        try {
            const response = await fetch(
                `${SUPABASE_URL}/rest/v1/${table}?select=count&limit=0&head=true`,
                {
                    headers: {
                        'apikey': SUPABASE_SERVICE_ROLE_KEY,
                        'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
                    },
                }
            )

            if (response.ok) {
                console.log(`  ✅ Table '${table}' exists`)
            } else {
                console.log(`  ❌ Table '${table}' not found`)
            }
        } catch (error) {
            console.log(`  ❌ Error checking '${table}':`, error)
        }
    }
}

// Run
runSQLSchema()
