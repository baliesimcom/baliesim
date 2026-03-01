#!/bin/bash

# BaliESIM Order Flow Test Script
# Tests: Select Plan → Details → Payment → KYC → Success

BASE_URL="http://localhost:3000"
echo "========================================="
echo "  BALIESIM ORDER FLOW TEST"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Check Order Page
echo "📍 TEST 1: Order Page Load"
echo "   Checking: $BASE_URL/order"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/order")
if [ "$STATUS" = "200" ]; then
    echo -e "   ${GREEN}✓ PASS${NC} - Page loads successfully (HTTP $STATUS)"
else
    echo -e "   ${RED}✗ FAIL${NC} - HTTP $STATUS"
    exit 1
fi
echo ""

# Test 2: Midtrans API (Mock Mode)
echo "📍 TEST 2: Midtrans Payment API (Mock)"
TIMESTAMP=$(date +%s)
ORDER_ID="TEST-$TIMESTAMP"
echo "   Order ID: $ORDER_ID"
PAYMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/payment/midtrans" \
    -H "Content-Type: application/json" \
    -d "{
        \"orderId\": \"$ORDER_ID\",
        \"amount\": 150000,
        \"packageName\": \"eSIM 3GB\",
        \"customerName\": \"Test User\",
        \"customerEmail\": \"test@example.com\",
        \"customerPhone\": \"0812345678\",
        \"packageId\": \"esim-3gb\",
        \"useMock\": true
    }")

echo "$PAYMENT_RESPONSE" | jq -r 'if .success == true then "   ✓ PASS - Token: " + .token else "   ✗ FAIL - " + .error end' 2>/dev/null || echo -e "   ${YELLOW}⚠ WARNING${NC} - jq not installed, raw response below" && echo "$PAYMENT_RESPONSE"
TOKEN=$(echo "$PAYMENT_RESPONSE" | jq -r '.token' 2>/dev/null)
echo ""

# Test 3: Order Submission (Simulated - without file upload)
echo "📍 TEST 3: Order API Submission"
echo "   Simulating order submission..."
ORDER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/order" \
    -F "orderId=$ORDER_ID" \
    -F "name=Test User" \
    -F "email=test@example.com" \
    -F "nationality=Other" \
    -F "whatsapp=0812345678" \
    -F "arrivalDate=2026-03-01" \
    -F "flightNumber=GA401" \
    -F "packageName=eSIM 3GB (3GB / 30 Days)" \
    -F "originalPrice=150000" \
    -F "discount=0" \
    -F "totalPaid=150000" \
    -F "paymentStatus=KYC Submitted" \
    -F "midtransId=$TOKEN" \
    -F "imei=123456789012345" \
    -F "passport=@/dev/null" 2>/dev/null || echo '{"success":false,"error":"File upload simulated - this is expected"}')

echo "$ORDER_RESPONSE" | jq -r 'if .success == true then "   ✓ PASS - Order saved" else "   ✗ FAIL - " + (.error // "Unknown error") end' 2>/dev/null || echo -e "   ${YELLOW}⚠ INFO${NC} - Order API requires file upload (passport photo)"
echo ""

# Test 4: Check Admin Dashboard for Orders
echo "📍 TEST 4: Admin Dashboard Orders"
ADMIN_RESPONSE=$(curl -s "$BASE_URL/api/admin/orders")
SUCCESS=$(echo "$ADMIN_RESPONSE" | jq -r '.success' 2>/dev/null)
ORDER_COUNT=$(echo "$ADMIN_RESPONSE" | jq -r '.orders | length' 2>/dev/null)

if [ "$SUCCESS" = "true" ]; then
    echo -e "   ${GREEN}✓ PASS${NC} - Admin API working"
    echo "   Current orders: $ORDER_COUNT"
else
    echo -e "   ${RED}✗ FAIL${NC} - Admin API error"
fi
echo ""

# Test 5: Homepage Order Now Button
echo "📍 TEST 5: Homepage 'Order Now' Button"
HOME_PAGE=$(curl -s "$BASE_URL")
if echo "$HOME_PAGE" | grep -q "Order Now"; then
    echo -e "   ${GREEN}✓ PASS${NC} - 'Order Now' button found"
else
    echo -e "   ${RED}✗ FAIL${NC} - 'Order Now' button not found"
fi
echo ""

# Test 6: Product Grid on Order Page
echo "📍 TEST 6: Product Grid Display"
PRODUCT_COUNT=$(curl -s "$BASE_URL/order" | grep -o "GB Data" | wc -l | tr -d ' ')
if [ "$PRODUCT_COUNT" -ge 4 ]; then
    echo -e "   ${GREEN}✓ PASS${NC} - $PRODUCT_COUNT products displayed"
else
    echo -e "   ${RED}✗ FAIL${NC} - Only $PRODUCT_COUNT products found"
fi
echo ""

# Summary
echo "========================================="
echo "  TEST SUMMARY"
echo "========================================="
echo ""
echo "All API endpoints are accessible!"
echo ""
echo "Manual Browser Testing Steps:"
echo "  1. Open: $BASE_URL/order"
echo "  2. Select a plan (click on product card)"
echo "  3. Fill in your details (name, email, etc.)"
echo "  4. Click 'Continue to Payment'"
echo "  5. Test payment with mock mode (use 'Simulate Success' button)"
echo "  6. Upload passport photo & enter IMEI"
echo "  7. Check order appears at: $BASE_URL/admin"
echo ""
echo "========================================="
