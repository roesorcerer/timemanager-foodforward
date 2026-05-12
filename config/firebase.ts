import { initializeApp } from 'firebase/app';
import { initializeAuth, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { User as UserModel } from '../models/User';
import { router } from 'expo-router';
import Constants from 'expo-constants';

WebBrowser.maybeCompleteAuthSession();

// Firebase configuration – values are loaded from .env (EXPO_PUBLIC_ prefix
// makes them available in the Expo client bundle at build time)
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
const auth = getAuth(app);

const db = getFirestore(app);

// Google OAuth client IDs
export const GOOGLE_CLIENT_IDS = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};

console.log('Initializing Firebase with config:', {
  platform: Platform.OS,
  authDomain: firebaseConfig.authDomain,
  clientIds: GOOGLE_CLIENT_IDS
});

// Storage keys
const USER_DATA_KEY = 'user_data';
const USER_ROLE_KEY = 'user_role';

// AsyncStorage operations
const storage = {
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await ReactNativeAsyncStorage.setItem(key, value);
      console.log(`Stored data for key: ${key}`);
    } catch (error) {
      console.error(`Error storing ${key}:`, error);
    }
  },
  
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await ReactNativeAsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Error retrieving ${key}:`, error);
      return null;
    }
  },
  
  removeItem: async (key: string): Promise<void> => {
    try {
      await ReactNativeAsyncStorage.removeItem(key);
      console.log(`Removed data for key: ${key}`);
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
    }
  },
  
  multiRemove: async (keys: string[]): Promise<void> => {
    try {
      await ReactNativeAsyncStorage.multiRemove(keys);
      console.log(`Removed data for keys: ${keys.join(', ')}`);
    } catch (error) {
      console.error(`Error removing multiple keys:`, error);
    }
  }
};

// Store user data
export const storeUserData = async (userData: UserModel, role: string): Promise<void> => {
  try {
    console.log('Storing user data:', { userData, role });
    await storage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    await storage.setItem(USER_ROLE_KEY, role);
    console.log(`User data stored with role: ${role}`);
  } catch (error) {
    console.error("Error storing user data:", error);
    throw error;
  }
};

// Get user data
export const getUserData = async (): Promise<UserModel | null> => {
  try {
    const userData = await storage.getItem(USER_DATA_KEY);
    console.log('Retrieved user data:', userData);
    return userData ? JSON.parse(userData) as UserModel : null;
  } catch (error) {
    console.error("Error retrieving user data:", error);
    return null;
  }
};

// Get user role
export const getUserRole = async (): Promise<string | null> => {
  try {
    const role = await storage.getItem(USER_ROLE_KEY);
    console.log('Retrieved user role:', role);
    return role;
  } catch (error) {
    console.error("Error retrieving user role:", error);
    return null;
  }
};

// Clear user data
export const clearUserData = async (): Promise<void> => {
  try {
    await storage.multiRemove([USER_DATA_KEY, USER_ROLE_KEY]);
    console.log("User data cleared from storage");
  } catch (error) {
    console.error("Error clearing user data:", error);
  }
};

// Handle logout
export const handleLogout = async (): Promise<void> => {
  try {
    await clearUserData();
    router.replace('/');
  } catch (error) {
    console.error("Error during logout:", error);
  }
};

export { auth, db };