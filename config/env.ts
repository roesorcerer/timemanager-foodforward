import { Platform } from 'react-native';
import Constants from 'expo-constants';

// 👇 Update this when you switch Wi‑Fi networks
const LOCAL_IP = '192.168.0.13';

const isDev = __DEV__;
const isWeb = Platform.OS === 'web';

// the URL of your Fly deployment:
const PROD_URL = 'https://ff-time-backend-weathered-glitter-4884.fly.dev';

export const API_URL = isDev
  ? isWeb
    ? 'http://localhost:3000'
    : `http://${LOCAL_IP}:3000`
  : PROD_URL;
