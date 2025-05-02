import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Use your computer's local IP address for development
const LOCAL_IP = '172.20.10.3'; // Updated by set-api-url.js // Updated to match the IP address being used

const isDev = __DEV__;
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://your-production-url.com'; //will handle later

export const API_URL = isDev
  ? isWeb
    ? `http://${LOCAL_IP}:3000`
    : `http://${LOCAL_IP}:3000`
  : PROD_URL;
