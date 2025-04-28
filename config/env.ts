import { Platform } from 'react-native';
import Constants from 'expo-constants';

// 👇 Update this when you switch Wi‑Fi networks
const LOCAL_IP = '172.29.192.1';

const isDev = __DEV__;
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://your-production-url.com'; //wil handle later

export const API_URL = isDev
  ? isWeb
    ? `http://${LOCAL_IP}:3000`
    : `http://${LOCAL_IP}:3000`
  : PROD_URL;
