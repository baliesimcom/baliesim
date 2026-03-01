# BaliESIM - Web App

Bali eSIM ordering system with admin dashboard for managing customer orders and KYC verification.

## Features

- **Customer Flow**
  - eSIM package selection (3GB, 9GB, 13GB, and SIM Card options)
  - Midtrans payment integration (Sandbox/Production modes)
  - Customer information and flight details
  - Passport photo upload (via Cloudinary)
  - QR code generation for order verification
  - Email confirmation with QR code

- **Admin Dashboard**
  - View all orders
  - Check passport photos and QR codes
  - Approve/Reject/Complete orders
  - Order statistics (Total, Pending KYC, Approved, Rejected)
  - Real-time order management

## Tech Stack

- **Frontend**: Next.js 16.1.6, React 19.2.3, Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Storage**: Cloudinary (25GB free tier) for images
- **Database**: Google Sheets for order storage
- **Payment**: Midtrans Payment Gateway
- **Email**: Nodemailer
- **QR Code**: qrcode library

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy the example below to `.env.local` and fill in your credentials:

```env
# Midtrans Configuration
MIDTRANS_ENVIRONMENT=sandbox
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxx
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxx
MIDTRANS_REDIRECT_URL=http://localhost:3000/payment/success
MIDTRANS_REDIRECT_FAILURE=http://localhost:3000/payment/failed

# Mode Testing
MIDTRANS_MOCK=false

# Google Sheets Configuration
GOOGLE_SHEET_ID=your-sheet-id
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}

# Google Drive Folder (Optional)
GOOGLE_DRIVE_FOLDER_ID=your-folder-id

# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_API_KEY=your-api-key
NEXT_PUBLIC_CLOUDINARY_API_SECRET=your-api-secret

# Email Configuration (Optional)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3. Google Sheets Setup

1. Create a Google Sheet with the following columns:
   - Order ID, Date, Name, Email, Nationality, WhatsApp, Arrival Date, Flight Number, Package, Original Price, Discount, Total Paid, Payment Status, Midtrans ID, Passport URL, IMEI, QR Code URL

2. Create a Google Cloud Service Account and download the JSON credentials

3. Share the Google Sheet with the service account email with Editor permissions

### 4. Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com)

2. Get your Cloud Name, API Key, and API Secret from the Dashboard

3. Add the credentials to `.env.local`

### 5. Email Configuration (Optional)

For Gmail, create an App Password:
1. Go to Google Account Settings > Security
2. Enable 2-Step Verification
3. Generate an App Password
4. Use the App Password in `EMAIL_PASS`

## Running the App

### Development

```bash
npm run dev
```

Visit: http://localhost:3000

### Build for Production

```bash
npm run build
npm start
```

## Pages

| Path | Description |
|------|-------------|
| `/` | Home page with package selection |
| `/order` | Order form and payment |
| `/payment/success` | Payment success page |
| `/payment/failed` | Payment failed page |
| `/admin` | Admin dashboard |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/payment/midtrans` | POST | Get Midtrans payment token |
| `/api/order` | POST | Submit order with passport photo |
| `/api/admin/orders` | GET | Get all orders |
| `/api/admin/orders` | PATCH | Update order status |

## Order Status Flow

1. **Paid** - Payment completed, waiting for KYC
2. **KYC Submitted** - Customer submitted passport photo
3. **Approved** - Admin verified passport
4. **Rejected** - Admin rejected the order
5. **Completed** - Order fulfilled

## Troubleshooting

### Cloudinary Upload Timeout

If you encounter timeout errors:
- Check your API credentials in `.env.local`
- Verify network connectivity to Cloudinary API
- Check Cloudinary dashboard for API rate limits

### Google Sheets Permission Errors

Ensure:
- Service account JSON is correctly formatted
- Service account email has Editor permission on the Sheet
- Sheet ID is correct

### Email Not Sending

For Gmail:
- Use App Password, not regular password
- Check `EMAIL_USER` and `EMAIL_PASS` in `.env.local`
- Ensure Less Secure Apps is enabled if using older accounts

## License

Private - BaliESIM
# baliesim
# baliesim
