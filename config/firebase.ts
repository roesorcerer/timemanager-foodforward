import { initializeApp } from 'firebase/app';
import { initializeAuth, browserLocalPersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { User as UserModel } from '../models/User';
import { router } from 'expo-router';

WebBrowser.maybeCompleteAuthSession();

const firebaseConfig = {
  apiKey: "AIzaSyBX3BWLZKtacinpS_3POwEAOxUod0LD3ts",
  authDomain: "time-manager-a7c49.firebaseapp.com",
  projectId: "time-manager-a7c49",
  storageBucket: "time-manager-a7c49.appspot.com",
  messagingSenderId: "939560089642",
  appId: "1:939560089642:web:8e86ea38cbc5b2ff4bab53",
  measurementId: "G-QB5T2RJQHD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with persistence
let auth;
if (Platform.OS === 'web') {
  console.log('Initializing web auth');
  auth = getAuth(app);
  auth.setPersistence(browserLocalPersistence);
} else {
  console.log('Initializing native auth');
  auth = initializeAuth(app);
}

const db = getFirestore(app);

// Google OAuth client IDs
export const GOOGLE_CLIENT_IDS = {
  // Web client ID (from Firebase Console -> Project Settings -> Web SDK configuration)
  webClientId: "683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com",
  // iOS client ID (from Google Cloud Console -> OAuth 2.0 Client IDs)
  iosClientId: "683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com",
  // Android client ID (from Google Cloud Console -> OAuth 2.0 Client IDs)
  androidClientId: "683097027536-ff8phgqhgume8ukh8koq49snpth41d3t.apps.googleusercontent.com"
};

console.log('Initializing Firebase with config:', {
  platform: Platform.OS,
  authDomain: firebaseConfig.authDomain,
  clientIds: GOOGLE_CLIENT_IDS
});

// Storage keys
const USER_DATA_KEY = 'user_data';
const USER_ROLE_KEY = 'user_role';

// Safe AsyncStorage operations that check for platform
const safeAsyncStorage = {
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS !== 'web') {
        await ReactNativeAsyncStorage.setItem(key, value);
        console.log(`Stored data for key: ${key}`);
      } else {
        // For web, use localStorage
        localStorage.setItem(key, value);
        console.log(`Stored data for key: ${key} in localStorage`);
      }
    } catch (error) {
      console.error(`Error storing ${key}:`, error);
    }
  },
  
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS !== 'web') {
        return await ReactNativeAsyncStorage.getItem(key);
      } else {
        // For web, use localStorage
        return localStorage.getItem(key);
      }
    } catch (error) {
      console.error(`Error retrieving ${key}:`, error);
      return null;
    }
  },
  
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS !== 'web') {
        await ReactNativeAsyncStorage.removeItem(key);
        console.log(`Removed data for key: ${key}`);
      } else {
        // For web, use localStorage
        localStorage.removeItem(key);
        console.log(`Removed data for key: ${key} from localStorage`);
      }
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
    }
  },
  
  multiRemove: async (keys: string[]): Promise<void> => {
    try {
      if (Platform.OS !== 'web') {
        await ReactNativeAsyncStorage.multiRemove(keys);
        console.log(`Removed data for keys: ${keys.join(', ')}`);
      } else {
        // For web, use localStorage
        keys.forEach(key => localStorage.removeItem(key));
        console.log(`Removed data for keys: ${keys.join(', ')} from localStorage`);
      }
    } catch (error) {
      console.error(`Error removing multiple keys:`, error);
    }
  }
};

// Store user data safely
export const storeUserData = async (userData: UserModel, role: string): Promise<void> => {
  try {
    console.log('Storing user data:', { userData, role });
    await safeAsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    await safeAsyncStorage.setItem(USER_ROLE_KEY, role);
    console.log(`User data stored with role: ${role}`);
  } catch (error) {
    console.error("Error storing user data:", error);
    throw error; // Propagate the error to handle it in the calling function
  }
};

// Get user data safely
export const getUserData = async (): Promise<UserModel | null> => {
  try {
    const userData = await safeAsyncStorage.getItem(USER_DATA_KEY);
    console.log('Retrieved user data:', userData);
    return userData ? JSON.parse(userData) as UserModel : null;
  } catch (error) {
    console.error("Error retrieving user data:", error);
    return null;
  }
};

// Get user role safely
export const getUserRole = async (): Promise<string | null> => {
  try {
    const role = await safeAsyncStorage.getItem(USER_ROLE_KEY);
    console.log('Retrieved user role:', role);
    return role;
  } catch (error) {
    console.error("Error retrieving user role:", error);
    return null;
  }
};

// Clear user data safely
export const clearUserData = async (): Promise<void> => {
  try {
    await safeAsyncStorage.multiRemove([USER_DATA_KEY, USER_ROLE_KEY]);
    console.log("User data cleared from storage");
  } catch (error) {
    console.error("Error clearing user data:", error);
  }
};

// Handle logout
export const handleLogout = async (): Promise<void> => {
  try {
    // Clear user data from storage
    await clearUserData();
    // Redirect to login screen
    router.replace('/');
  } catch (error) {
    console.error("Error during logout:", error);
  }
};

export { auth, db };