import { google } from "googleapis";
import path from "path";

function getAuth() {
  const credentialsPath = path.join(process.cwd(), "credentials.json");

  // Check if credentials JSON is provided via environment variable (Vercel/Production)
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
      return new google.auth.GoogleAuth({
        credentials,
        scopes: [
          "https://www.googleapis.com/auth/spreadsheets",
          "https://www.googleapis.com/auth/drive",
        ],
      });
    } catch (e) {
      console.error("Failed to parse GOOGLE_SERVICE_ACCOUNT_JSON", e);
    }
  }

  // Fallback to local credentials.json
  return new google.auth.GoogleAuth({
    keyFile: credentialsPath,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive",
    ],
  });
}

function getSheets() {
  return google.sheets({ version: "v4", auth: getAuth() });
}

function getDrive() {
  return google.drive({ version: "v3", auth: getAuth() });
}

function getSheetId(): string {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheetId) {
    throw new Error('GOOGLE_SHEET_ID environment variable is not set');
  }
  return sheetId;
}

// Auto-detect sheet tab name (handles "Sheet1", "Lembar 1", etc.)
async function getFirstSheetName(): Promise<string> {
  const sheets = getSheets();
  const meta = await sheets.spreadsheets.get({
    spreadsheetId: getSheetId(),
    fields: "sheets.properties.title",
  });
  return meta.data.sheets?.[0]?.properties?.title || "Sheet1";
}

export async function ensureHeaders() {
  const sheets = getSheets();
  const sheetName = await getFirstSheetName();

  // Check if headers already exist
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A1:R1`,
  });

  if (response.data.values && response.data.values.length > 0) {
    return; // Headers already set
  }

  // Set headers
  const headers = [
    "Order ID",
    "Date",
    "Name",
    "Email",
    "Nationality",
    "WhatsApp",
    "Arrival Date",
    "Flight Number",
    "Package",
    "Original Price (IDR)",
    "Discount (IDR)",
    "Total Paid (IDR)",
    "Payment Status",
    "Midtrans Transaction ID",
    "Passport Photo",
    "IMEI",
    "QR Code",
    "Status",
  ];

  await sheets.spreadsheets.values.update({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A1`,
    valueInputOption: "RAW",
    requestBody: {
      values: [headers],
    },
  });
}

export interface OrderData {
  orderId: string;
  date: string;
  name: string;
  email: string;
  nationality: string;
  whatsapp: string;
  arrivalDate: string;
  flightNumber: string;
  packageName: string;
  originalPrice: number;
  discount: number;
  totalPaid: number;
  paymentStatus: string;
  midtransId: string;
  passportUrl: string;
  imei: string;
  qrCodeUrl?: string;
  status: string;
}

export interface ReviewData {
  name: string;
  nationality: string;
  rating: number;
  text: string;
  date: string;
}

export async function getAllReviews(): Promise<ReviewData[]> {
  const sheets = getSheets();
  const sheetName = "Reviews";

  try {
    // Check if Reviews sheet exists
    const meta = await sheets.spreadsheets.get({ spreadsheetId: getSheetId() });
    const sheetExists = meta.data.sheets?.some(
      (s) => s.properties?.title === sheetName
    );

    if (!sheetExists) {
      return []; // No reviews yet
    }

    // Get all reviews from sheet
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: getSheetId(),
      range: `${sheetName}!A:E`,
    });

    const rows = response.data.values || [];
    if (rows.length <= 1) return []; // Only headers or empty

    // Skip header row, parse data rows
    const reviews: ReviewData[] = [];
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length < 5) continue;

      reviews.push({
        date: row[0] || "",
        name: row[1] || "",
        nationality: row[2] || "",
        rating: parseInt(row[3]) || 0,
        text: row[4] || "",
      });
    }

    // Sort by date descending (newest first)
    return reviews.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
}

export async function getAllOrders(): Promise<OrderData[]> {
  const sheets = getSheets();
  const sheetName = await getFirstSheetName();

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A:R`,
  });

  const rows = response.data.values || [];
  // Skip header row (index 0), need at least 1 data row
  if (rows.length < 2) return []; // No orders (only header or empty)

  // Skip header row, parse data rows
  const orders: OrderData[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 17) continue; // Skip invalid rows

    orders.push({
      orderId: row[0] || "",
      date: row[1] || "",
      name: row[2] || "",
      email: row[3] || "",
      nationality: row[4] || "",
      whatsapp: row[5] || "",
      arrivalDate: row[6] || "",
      flightNumber: row[7] || "",
      packageName: row[8] || "",
      originalPrice: Number(row[9]) || 0,
      discount: Number(row[10]) || 0,
      totalPaid: Number(row[11]) || 0,
      paymentStatus: row[12] || "",
      midtransId: row[13] || "",
      passportUrl: row[14] || "",
      imei: row[15] || "",
      qrCodeUrl: row[16] || "",
      status: row[17] || "KYC Submitted",
    });
  }

  // Sort by date descending (newest first)
  return orders.sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return dateB - dateA;
  });
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: string,
): Promise<void> {
  const sheets = getSheets();
  const sheetName = await getFirstSheetName();

  // Get all rows to find the order index
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A:R`,
  });

  const rows = response.data.values || [];
  if (rows.length <= 1) throw new Error("No orders found");

  // Find the row index (1-indexed, +1 for header row)
  let rowIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i] && rows[i][0] === orderId) {
      rowIndex = i + 1; // +1 for 1-indexed row number
      break;
    }
  }

  if (rowIndex === -1) throw new Error("Order not found");

  // Update the Status column (column R = 18)
  // Update Payment Status column (column M = 12, 0-indexed = 11)
  await sheets.spreadsheets.values.update({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!R${rowIndex}`,
    valueInputOption: "RAW",
    requestBody: {
      values: [[newStatus]],
    },
  });
}

export async function appendOrder(order: OrderData) {
  const sheets = getSheets();
  const sheetName = await getFirstSheetName();

  await ensureHeaders();

  // Determine Status (column R) based on context:
  // - Payment Status (column M) should always reflect payment status from Midtrans
  // - Status (column R) should be "KYC Submitted" after form submission
  const status = order.paymentStatus || "PAID";

  const row = [
    order.orderId,
    order.date,
    order.name,
    order.email,
    order.nationality,
    order.whatsapp,
    order.arrivalDate,
    order.flightNumber,
    order.packageName,
    order.originalPrice,
    order.discount,
    order.totalPaid,
    status,  // Column M: Payment Status
    order.midtransId,
    order.passportUrl,
    order.imei,
    order.qrCodeUrl || "",
    "KYC Submitted",  // Column R: Status - set to KYC Submitted after form submission
  ];

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A:R`,
    valueInputOption: "RAW",
    requestBody: {
      values: [row],
    },
  });

  return response.data;
}

export async function appendReview(review: ReviewData) {
  const sheets = getSheets();
  const sheetName = "Reviews";

  // Ensure the sheet exists and has headers
  const meta = await sheets.spreadsheets.get({ spreadsheetId: getSheetId() });
  const sheetExists = meta.data.sheets?.some(
    (s) => s.properties?.title === sheetName,
  );

  if (!sheetExists) {
    // Create the sheet
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: getSheetId(),
      requestBody: {
        requests: [{ addSheet: { properties: { title: sheetName } } }],
      },
    });

    // Add headers
    const headers = ["Date", "Name", "Nationality", "Rating", "Review Text"];
    await sheets.spreadsheets.values.update({
      spreadsheetId: getSheetId(),
      range: `${sheetName}!A1`,
      valueInputOption: "RAW",
      requestBody: { values: [headers] },
    });
  }

  const row = [
    review.date,
    review.name,
    review.nationality,
    review.rating,
    review.text,
  ];

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A:E`,
    valueInputOption: "RAW",
    requestBody: {
      values: [row],
    },
  });

  return response.data;
}

// ─── DRIVE ──────────────────────────────────────────────

// Generic file upload to Google Drive
export async function uploadToDrive(
  fileName: string,
  mimeType: string,
  fileBuffer: Buffer,
  folderId?: string,
): Promise<string> {
  const drive = getDrive();
  const targetFolderId = folderId || process.env.GOOGLE_DRIVE_FOLDER_ID;

  // Upload file
  const { Readable } = await import("stream");
  const stream = new Readable();
  stream.push(fileBuffer);
  stream.push(null);

  const requestBody: { name: string; parents?: string[] } = { name: fileName };
  if (targetFolderId) {
    requestBody.parents = [targetFolderId];
  }

  const file = await drive.files.create({
    requestBody,
    media: {
      mimeType,
      body: stream,
    },
    fields: "id, webViewLink",
    supportsAllDrives: true,
  });

  // Make file viewable via link
  await drive.permissions.create({
    fileId: file.data.id!,
    requestBody: {
      role: "reader",
      type: "anyone",
    },
    supportsAllDrives: true,
  });

  return `https://drive.google.com/uc?export=view&id=${file.data.id}`;
}

// Keep the old name for backward compatibility if needed, or just redirect
export async function uploadPassportToDrive(
  fileName: string,
  mimeType: string,
  fileBuffer: Buffer,
): Promise<string> {
  return uploadToDrive(fileName, mimeType, fileBuffer);
}
