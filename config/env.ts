import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Use your computer's local IP address for development
const LOCAL_IP = '10.140.7.138'; // Updated by set-api-url.js

const isDev = false; // Use production mode
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://backend-latest-of9o.onrender.com'; // Remove trailing slash

export const API_URL = isDev
  ? isWeb
    ? 'http://localhost:3000'  // Use localhost for web builds
    : `http://${LOCAL_IP}:3000`  // Use IP for mobile builds
  : PROD_URL;

// Firebase Configuration
export const FIREBASE_CONFIG = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID
};

// Google OAuth Configuration
export const GOOGLE_CLIENT_IDS = {
  webClientId: process.env.GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.GOOGLE_IOS_CLIENT_ID,
  androidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID
};
