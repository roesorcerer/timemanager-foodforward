import { Platform } from 'react-native';
import Constants from 'expo-constants';

// 👇 Change this when you switch networks
const LOCAL_IP = '10.140.7.138'; // Your current IPv4 address

const isDev = !Constants.appOwnership || __DEV__;
const isWeb = Platform.OS === 'web';
const isAndroid = Platform.OS === 'android';

// In dev, use localhost or your current IP
export const API_URL = isDev
  ? isWeb
    ? `http://localhost:3000`
    : `http://${LOCAL_IP}:3000`
  : 'https://api.foodforward.com'; // replace with production backend when ready 
