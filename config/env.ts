import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Use your computer's local IP address for development
const LOCAL_IP = '10.140.7.138'; // Updated by set-api-url.js

const isDev = __DEV__;
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://your-production-url.com'; //will handle later

export const API_URL = isDev
  ? isWeb
    ? 'http://localhost:3000'  // Use localhost for web builds
    : `http://${LOCAL_IP}:3000`  // Use IP for mobile builds
  : PROD_URL;
