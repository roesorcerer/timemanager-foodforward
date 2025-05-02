import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Use your computer's local IP address for development
const LOCAL_IP = '10.41.25.179'; // This matches the IP detected by set-api-url script

const isDev = __DEV__;
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://your-production-url.com'; //will handle later

export const API_URL = isDev
  ? isWeb
    ? `http://${LOCAL_IP}:3000`
    : `http://${LOCAL_IP}:3000`
  : PROD_URL;
