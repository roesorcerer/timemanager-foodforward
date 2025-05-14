//Lets backend create Firebase accounts
import admin from 'firebase-admin';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_PRIVATE_KEY',
  'FIREBASE_CLIENT_EMAIL'
];

const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error('Error: Missing required environment variables:');
  missingEnvVars.forEach(varName => console.error(`- ${varName}`));
  console.error('\nPlease set these variables in your .env file');
  process.exit(1);
}

// Check if Firebase Admin is already initialized
const apps = admin.apps;
let firebaseAdmin;

try {
  if (!apps.length) {
    // Initialize Firebase Admin with environment variables
    firebaseAdmin = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL
      })
    });
    console.log('Firebase Admin SDK initialized successfully');
  } else {
    // Use existing app instance
    firebaseAdmin = apps[0];
    console.log('Using existing Firebase Admin SDK instance');
  }
} catch (error) {
  console.error('Error initializing Firebase Admin SDK:', error);
  // Add more specific error handling
  if (error.code === 'app/duplicate-app') {
    console.error('Firebase Admin app already exists');
  } else if (error.code === 'app/invalid-credential') {
    console.error('Invalid Firebase Admin credentials');
  } else {
    console.error('Unknown error during Firebase Admin initialization');
  }
  process.exit(1);
}

// Export the admin instance
export default firebaseAdmin;
