/**
 * Supabase Backup Script
 * Usage: npx tsx scripts/backup-supabase.ts
 *
 * This script backs up all Supabase data to local JSON files
 * and manages backup rotation (keeps last 7 days of backups)
 *
 * Setup for automated backups:
 * - Mac: Add to crontab: `0 2 * * * npx tsx /Users/badekwong/Desktop/webplan/scripts/backup-supabase.ts >> /tmp/backup.log 2>&1`
 * - Linux: Add to crontab: `0 2 * * * cd /Users/badekwong/Desktop/webplan && npx tsx scripts/backup-supabase.ts >> /var/log/backup.log 2>&1`
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs/promises'
import path from 'path'

// Load environment variables
import dotenv from 'dotenv'
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Backup configuration
const BACKUP_CONFIG = {
    maxBackups: 7, // Keep last 7 days of backups
    backupDir: path.join(process.cwd(), 'backups'),
    tables: ['orders', 'promo_codes', 'reviews', 'site_config', 'profiles']
}

// Create Supabase client with service role
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
})

console.log('╔══════════════════════════════════════════════════════╗')
console.log('║  Supabase Backup Script                         ║')
console.log('╚══════════════════════════════════════════════════╝')

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Missing Supabase credentials!')
    process.exit(1)
}

async function ensureBackupDir() {
    try {
        await fs.mkdir(BACKUP_CONFIG.backupDir, { recursive: true })
    } catch (error) {
        console.error('Error creating backup directory:', error)
    }
}

async function backupTable(tableName: string): Promise<any[]> {
    try {
        const { data, error } = await supabase
            .from(tableName)
            .select('*')

        if (error) {
            console.error(` ❌ Error backing up ${tableName}:`, error.message)
            return []
        }

        console.log(` ✓ Backed up ${tableName}: ${data.length} records`)
        return data || []
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(` ❌ Error backing up ${tableName}:`, errorMessage)
        return []
    }
}

async function rotateBackups() {
    try {
        const backupFiles = await fs.readdir(BACKUP_CONFIG.backupDir)
        const backupFileNames = backupFiles
            .filter(f => f.endsWith('.json'))
            .sort((a, b) => b.localeCompare(a))

        if (backupFileNames.length > BACKUP_CONFIG.maxBackups) {
            const filesToDelete = backupFileNames.slice(0, backupFileNames.length - BACKUP_CONFIG.maxBackups)
            console.log(` 🗑️  Deleting ${filesToDelete.length} old backup(s)...`)

            for (const file of filesToDelete) {
                const filePath = path.join(BACKUP_CONFIG.backupDir, file)
                await fs.unlink(filePath)
                console.log(`    ✗ Deleted: ${file}`)
            }
        }
    } catch (error) {
        console.error('❌ Error rotating backups:', error)
    }
}

async function createBackup() {
    const timestamp = new Date()
    const dateStr = timestamp.toISOString()
    const backupFile = path.join(BACKUP_CONFIG.backupDir, `backup-${dateStr}.json`)

    console.log('\n' + '='.repeat(50))
    console.log(`Starting backup at ${timestamp.toISOString()}`)

    // Backup each table
    const backupData: any = {
        timestamp: dateStr,
        version: '1.0',
        project: 'bali-esim',
        environment: process.env.NODE_ENV || 'development'
    }

    for (const tableName of BACKUP_CONFIG.tables) {
        console.log(`\n📦 Backing up ${tableName}...`)
        const data = await backupTable(tableName)
        backupData[tableName] = data
    }

    // Calculate summary
    const summary = {
        totalRecords: 0,
        tables: {} as Record<string, number>
    }

    for (const [key, value] of Object.entries(backupData)) {
        if (key !== 'timestamp' && key !== 'version' && key !== 'project' && key !== 'environment') {
            const count = Array.isArray(value) ? value.length : 0
            summary.totalRecords += count
            summary.tables[key] = count
        }
    }

    // Write backup to file using JSON.stringify (pretty print for readability)
    const jsonBackup = JSON.stringify(backupData, null, 2) as any

    await fs.writeFile(backupFile, jsonBackup, 'utf-8')

    console.log('\n' + '='.repeat(50))
    console.log('Backup Summary:')
    console.log(` 📁 File: ${backupFile}`)
    console.log(` 📊 Total Records: ${summary.totalRecords}`)
    console.log(` 📋 Tables: ${Object.keys(summary.tables).length}`)

    for (const [table, count] of Object.entries(summary.tables)) {
        console.log(`    • ${table}: ${count} records`)
    }

    console.log('\n' + '='.repeat(50))
    console.log(`✅ Backup saved to: ${backupFile}`)
    console.log(`   File size: ${(await fs.stat(backupFile)).size / 1024} KB`)

    return backupFile
}

async function main() {
    try {
        await ensureBackupDir()
        await rotateBackups()
        const backupFile = await createBackup()

        console.log('\n╔════════════════════════════════════════════════════╗')
        console.log('║  ✅ Backup Completed Successfully!            ║')
        console.log('╚════════════════════════════════════════════════╝')

        // Calculate next backup time
        const nextBackup = new Date(Date.now() + (24 * 60 * 60 * 1000)) // 24 hours
        const hoursLeft = Math.ceil((nextBackup.getTime() - Date.now()) / (1000 * 60 * 60))

        console.log(`\n⏰ Next scheduled backup: ${nextBackup.toISOString()}`)
        console.log(`   (${hoursLeft} hours from now)`)

    } catch (error) {
        console.error('\n╔════════════════════════════════════════════════════════╗')
        console.log('║  ❌ Backup Failed!                           ║')
        console.log('╚══════════════════════════════════════════════╝')
        console.error('\nError:', error)
        process.exit(1)
    }
}

main()
