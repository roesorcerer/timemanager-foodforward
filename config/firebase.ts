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
  inMemoryPersistence
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
const auth = getAuth(app);
const db = getFirestore(app);

// Set Firebase persistence based on platform
try {
  // For web, use browser local persistence
  if (Platform.OS === 'web') {
    setPersistence(auth, browserLocalPersistence).catch(error => {
      console.error("Error setting auth persistence:", error);
    });
  } else {
    // For mobile, use in-memory persistence to prevent auto-login issues
    setPersistence(auth, inMemoryPersistence).catch(error => {
      console.error("Error setting auth persistence:", error);
    });
  }
} catch (error) {
  console.log("Persistence setup error:", error);
}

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
  setItem: async (key, value) => {
    try {
      if (Platform.OS !== 'web' || (typeof window !== 'undefined')) {
        await AsyncStorage.setItem(key, value);
        console.log(`Stored data for key: ${key}`);
      }
    } catch (error) {
      console.error(`Error storing ${key}:`, error);
    }
  },
  
  getItem: async (key) => {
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
  
  removeItem: async (key) => {
    try {
      if (Platform.OS !== 'web' || (typeof window !== 'undefined')) {
        await AsyncStorage.removeItem(key);
        console.log(`Removed data for key: ${key}`);
      }
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
    }
  },
  
  multiRemove: async (keys) => {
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
export const storeUserData = async (userData, role) => {
  try {
    await safeAsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    await safeAsyncStorage.setItem(USER_ROLE_KEY, role);
    console.log(`User data stored with role: ${role}`);
  } catch (error) {
    console.error("Error storing user data:", error);
  }
};

// Get user data safely
export const getUserData = async () => {
  try {
    const userData = await safeAsyncStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error("Error retrieving user data:", error);
    return null;
  }
};

// Get user role safely
export const getUserRole = async () => {
  try {
    return await safeAsyncStorage.getItem(USER_ROLE_KEY);
  } catch (error) {
    console.error("Error retrieving user role:", error);
    return null;
  }
};

// Clear user data safely
export const clearUserData = async () => {
  try {
    await safeAsyncStorage.multiRemove([USER_DATA_KEY, USER_ROLE_KEY]);
    console.log("User data cleared from storage");
  } catch (error) {
    console.error("Error clearing user data:", error);
  }
};

// Email/Password auth
export const registerWithEmail = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const loginWithEmail = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Custom hook for Google auth with better web support
export const useGoogleAuth = () => {
  // Configure Google auth request for native platforms
  const [request, response, nativePromptAsync] = Google.useAuthRequest({
    expoClientId: GOOGLE_CLIENT_IDS.webClientId,
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId, 
    scopes: ['profile', 'email'],
    redirectUri: Platform.select({
      web: 'https://auth.expo.io/@roesorcerer/myapp1',
      default: 'com.googleusercontent.apps.683097027536-ntsbi26rl9729lbvah7g1krhk11977b9:/oauth2redirect/google'
    }),
    usePKCE: true,
    responseType: Platform.select({
      web: 'token',
      default: 'id_token'
    }),
    prompt: 'select_account'
  });

  // Create a Google provider for direct Firebase auth on web
  const googleProvider = new GoogleAuthProvider();
  googleProvider.addScope('profile');
  googleProvider.addScope('email');
  googleProvider.setCustomParameters({
    prompt: 'select_account'
  });

  const handleGoogleSignIn = async () => {
    try {
      console.log("Starting Google Sign-In process...");
      
      // First, ensure user is signed out
      try {
        await signOut(auth);
        console.log("Previous user signed out");
      } catch (signOutError) {
        console.log("No user to sign out or error:", signOutError);
      }
      
      // Use different auth flow based on platform
      if (Platform.OS === 'web') {
        console.log("Using web authentication flow with Firebase popup");
        try {
          // On web, use direct Firebase popup for better cross-origin handling
          const result = await signInWithPopup(auth, googleProvider);
          console.log("Firebase web sign-in successful");
          
          // Return a userCredential-like object to match the mobile flow
          return { 
            user: result.user 
          };
        } catch (error) {
          console.error("Firebase web sign-in error:", error);
          throw error;
        }
      } else {
        // For native platforms, use Expo Auth Session
        console.log("Using native authentication flow");
        const result = await nativePromptAsync({ showInRecents: true });
        console.log("Google OAuth result type:", result.type);
        
        if (result?.type === 'success') {
          const { authentication } = result;
          
          if (!authentication?.accessToken) {
            throw new Error('No access token received from Google');
          }

          console.log("Got Google authentication token, signing in to Firebase...");
          
          // Create the appropriate credential based on platform
          const credential = GoogleAuthProvider.credential(authentication.idToken, authentication.accessToken);

          // Sign in to Firebase
          const userCredential = await signInWithCredential(auth, credential);
          
          if (!userCredential?.user) {
            throw new Error('Failed to get user credentials from Firebase');
          }

          console.log("Firebase sign-in successful for:", userCredential.user.email);
          return userCredential;
        } else if (result?.type === 'error') {
          console.error("Google Sign-In error:", result.error);
          throw new Error(result.error?.message || 'Google Sign-In was canceled or failed');
        } else {
          console.log("Sign-in was canceled");
          return null;
        }
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

  return {
    request,
    response, 
    promptAsync: handleGoogleSignIn
  };
};

export const getCurrentUser = () => {
  return auth.currentUser;
};

export const logOut = async () => {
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