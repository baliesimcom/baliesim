/**
 * Test Order API
 * Run: npx tsx scripts/test-order.ts
 */

import fs from 'fs'
import path from 'path'

async function testOrderAPI() {
    const orderId = `TEST-${Date.now()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`

    console.log('╔════════════════════════════════════════════════════╗')
    console.log('║  Test Order API                              ║')
    console.log('╚════════════════════════════════════════════════════╝')

    // Create a simple test image buffer (1x1 pixel PNG)
    const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
    const testImageBuffer = Buffer.from(testImageBase64, 'base64')

    // Create form data manually
    const formData = new FormData()
    formData.append('orderId', orderId)
    formData.append('name', 'Test User')
    formData.append('email', 'test@example.com')
    formData.append('nationality', 'Indonesian')
    formData.append('whatsapp', '08123456789')
    formData.append('arrivalDate', '2026-04-01')
    formData.append('flightNumber', 'GA123')
    formData.append('packageName', 'SIM CARD 3GB (3GB / 30 Days)')
    formData.append('originalPrice', '100000')
    formData.append('discount', '0')
    formData.append('totalPaid', '100000')
    formData.append('paymentStatus', 'PAID')
    formData.append('midtransId', 'TEST-MIDTRANS-ID')
    formData.append('imei', '123456789012345')

    // Add the test image as a file
    formData.append('passport', new Blob([testImageBuffer], { type: 'image/png' }), 'test-passport.png')

    console.log('\n📦 Sending order request...')
    console.log(`   Order ID: ${orderId}`)

    try {
        const response = await fetch('http://localhost:3000/api/order', {
            method: 'POST',
            body: formData,
        })

        const result = await response.json()

        if (response.ok) {
            console.log('\n✅ Order created successfully!')
            console.log(`   Order ID: ${result.orderId}`)
            console.log(`   QR Code URL: ${result.qrCodeUrl}`)
            console.log(`   Passport URL: ${result.passportUrl}`)
            console.log(`   Email Sent: ${result.emailSent}`)
        } else {
            console.log('\n❌ Order failed!')
            console.log(`   Error: ${result.error}`)
        }
    } catch (error) {
        console.log('\n❌ Request failed!')
        console.log(`   Error: ${error}`)
    }
}

testOrderAPI()
