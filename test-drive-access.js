import { google } from 'googleapis';
import { config } from 'dotenv';

config({ path: '.env.local' });

console.log('Testing Google Drive access...');
console.log('Folder ID:', process.env.GOOGLE_DRIVE_FOLDER_ID);

const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
console.log('Service Account:', credentials.client_email);

const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/drive']
});

const drive = google.drive({ version: 'v3', auth });

// Test 1: List files in folder
console.log('\n--- Test 1: List files in folder ---');
drive.files.list({
    q: '"' + process.env.GOOGLE_DRIVE_FOLDER_ID + '" in parents',
    fields: 'files(id, name)',
    supportsAllDrives: true
}).then(response => {
    console.log('✓ Files found:', response.data.files.length);
    console.log('Files:', JSON.stringify(response.data.files, null, 2));
}).catch(error => {
    console.error('✗ Error listing files:', error.message);
    console.error('Details:', JSON.stringify(error.response?.data || {}, null, 2));
});

// Test 2: Try to upload a simple test file
console.log('\n--- Test 2: Upload test file ---');
const buffer = Buffer.from('Test file content', 'utf8');

drive.files.create({
    requestBody: {
        name: 'test-' + Date.now() + '.txt',
        parents: [process.env.GOOGLE_DRIVE_FOLDER_ID]
    },
    media: {
        mimeType: 'text/plain',
        body: buffer
    },
    fields: 'id, webViewLink',
    supportsAllDrives: true
}).then(response => {
    console.log('✓ Upload successful!');
    console.log('File ID:', response.data.id);
    console.log('View Link:', response.data.webViewLink);
}).catch(error => {
    console.error('✗ Upload failed:', error.message);
    console.error('Details:', JSON.stringify(error.response?.data || {}, null, 2));
});
