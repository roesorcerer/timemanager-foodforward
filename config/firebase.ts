import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  getAuth,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  UserCredential,
  User,
  initializeAuth,
  getReactNativePersistence,
  Auth
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';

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

// Define user data interface
export interface UserData {
  id: string;
  email: string;
  name: string;
  profilePic?: string;
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize auth with platform-specific persistence
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(error => {
    console.error('Error setting persistence:', error);
  });
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

const db = getFirestore(app);

// Google OAuth configuration
const GOOGLE_CLIENT_IDS = {
  webClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com',
  iosClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com',
  androidClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com'
};

// Storage keys
const USER_DATA_KEY = 'user_data';
const USER_ROLE_KEY = 'user_role';

// Safe AsyncStorage operations that check for platform
const safeAsyncStorage = {
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS !== 'web' || (typeof window !== 'undefined')) {
        await AsyncStorage.setItem(key, value);
        console.log(`Stored data for key: ${key}`);
      }
    } catch (error) {
      console.error(`Error storing ${key}:`, error);
    }
  },
  
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS !== 'web' || (typeof window !== 'undefined')) {
        return await AsyncStorage.getItem(key);
      }
      return null;
    } catch (error) {
      console.error(`Error retrieving ${key}:`, error);
      return null;
    }
  },
  
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS !== 'web' || (typeof window !== 'undefined')) {
        await AsyncStorage.removeItem(key);
        console.log(`Removed data for key: ${key}`);
      }
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
    }
  },
  
  multiRemove: async (keys: string[]): Promise<void> => {
    try {
      if (Platform.OS !== 'web' || (typeof window !== 'undefined')) {
        await AsyncStorage.multiRemove(keys);
        console.log(`Removed data for keys: ${keys.join(', ')}`);
      }
    } catch (error) {
      console.error(`Error removing multiple keys:`, error);
    }
  }
};

// Store user data safely
export const storeUserData = async (userData: UserData, role: string): Promise<void> => {
  try {
    await safeAsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    await safeAsyncStorage.setItem(USER_ROLE_KEY, role);
    console.log(`User data stored with role: ${role}`);
  } catch (error) {
    console.error("Error storing user data:", error);
  }
};

// Get user data safely
export const getUserData = async (): Promise<UserData | null> => {
  try {
    const userData = await safeAsyncStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) as UserData : null;
  } catch (error) {
    console.error("Error retrieving user data:", error);
    return null;
  }
};

// Get user role safely
export const getUserRole = async (): Promise<string | null> => {
  try {
    return await safeAsyncStorage.getItem(USER_ROLE_KEY);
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

// Email/Password auth
export const registerWithEmail = (email: string, password: string): Promise<UserCredential> => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const loginWithEmail = (email: string, password: string): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Define a type for the credential result to match both native and web auth flows
interface AuthCredentialResult {
  user: User;
}

// Custom hook for Google auth with better web support
export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    scopes: ['profile', 'email'],
  });

  // Create a Google provider for direct Firebase auth on web
  const googleProvider = new GoogleAuthProvider();
  googleProvider.addScope('profile');
  googleProvider.addScope('email');
  googleProvider.setCustomParameters({
    prompt: 'select_account'
  });

  const handleGoogleSignIn = async (): Promise<AuthCredentialResult | null> => {
    try {
      console.log("=== Google Sign-In: Starting process ===");
      console.log("Platform:", Platform.OS);
      console.log("Is Expo Go:", __DEV__);

      // Sign out any previous user
      try {
        await signOut(auth);
        console.log("=== Google Sign-In: Previous user signed out ===");
      } catch (signOutError) {
        console.log("=== Google Sign-In: No user to sign out or error ===", signOutError);
      }

      if (Platform.OS === 'web') {
        console.log("=== Google Sign-In: Using web authentication flow ===");
        try {
          const result = await signInWithPopup(auth, googleProvider);
          console.log("=== Google Sign-In: Firebase web sign-in successful ===", result);
          return { user: result.user };
        } catch (error) {
          console.error("=== Google Sign-In: Firebase web sign-in error ===", error);
          throw error;
        }
      } else {
        console.log("=== Google Sign-In: Using native authentication flow ===");
        
        // For Expo Go, we'll skip Google Auth and return null
        if (__DEV__) {
          console.log("=== Google Sign-In: Running in Expo Go, skipping Google Auth ===");
          return null;
        }

        let result;
        try {
          result = await promptAsync({ showInRecents: true });
          console.log("=== Google Sign-In: nativePromptAsync result ===", result);
        } catch (error) {
          console.error("=== Google Sign-In: Error during nativePromptAsync ===", error);
          throw error;
        }

        if (result?.type === 'success') {
          const { authentication } = result;
          console.log("=== Google Sign-In: Authentication object ===", authentication);

          if (!authentication?.accessToken) {
            console.error("=== Google Sign-In: No access token received from Google ===");
            throw new Error('No access token received from Google');
          }

          try {
            const credential = GoogleAuthProvider.credential(authentication.idToken, authentication.accessToken);
            const userCredential = await signInWithCredential(auth, credential);
            console.log("=== Google Sign-In: Firebase sign-in successful ===", userCredential);
            return userCredential;
          } catch (firebaseError) {
            console.error("=== Google Sign-In: Error signing in to Firebase ===", firebaseError);
            throw firebaseError;
          }
        } else if (result?.type === 'error') {
          console.error("=== Google Sign-In: Google Sign-In error ===", result.error);
          throw new Error(result.error?.message || 'Google Sign-In was canceled or failed');
        } else {
          console.log("=== Google Sign-In: Sign-in was canceled or no result ===", result);
          return null;
        }
      }
    } catch (error) {
      console.error("=== Google Sign-In: Outer catch error ===", error);
      throw error;
    }
  };

  return {
    request,
    response,
    promptAsync: handleGoogleSignIn
  };
};

export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

export const logOut = async (): Promise<void> => {
  try {
    console.log("Signing out user from Firebase...");
    await signOut(auth);
    await clearUserData();
    console.log("User successfully signed out");
  } catch (error) {
    console.error('Error signing out:', error);
  }
};

// Safely perform an initial logout when possible
if (typeof window !== 'undefined') {
  (async () => {
    try {
      console.log("Performing initial logout on firebase config load");
      await logOut();
    } catch (error) {
      console.error("Error during initial logout:", error);
    }
  })();
}

export { auth, db, onAuthStateChanged, GOOGLE_CLIENT_IDS };