import { Platform } from 'react-native';

// Use your computer's local IP address for development
const LOCAL_IP = '10.140.7.138'; // Updated by set-api-url.js

const isDev = true; // Use development mode
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://backend-latest-of9o.onrender.com'; // Remove trailing slash

export const API_URL = isDev
  ? isWeb
    ? 'http://localhost:3000'  // Use localhost for web builds
    : `http://${LOCAL_IP}:3000`  // Use IP for mobile builds
  : PROD_URL;
