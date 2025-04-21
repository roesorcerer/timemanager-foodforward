import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  signInWithCredential,
  getAuth,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';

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

// Google OAuth configuration
const GOOGLE_CLIENT_IDS = {
  webClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com',
  iosClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com',
  androidClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com'
};

// Email/Password auth
export const registerWithEmail = (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const loginWithEmail = (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Custom hook for Google auth
export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    scopes: ['profile', 'email'],
    redirectUri: Platform.select({
      web: 'https://auth.expo.io/@roesorcerer/myapp1',
      ios: 'com.googleusercontent.apps.683097027536-ntsbi26rl9729lbvah7g1krhk11977b9:/oauth2redirect/google',
      android: 'com.googleusercontent.apps.683097027536-ntsbi26rl9729lbvah7g1krhk11977b9:/oauth2redirect/google'
    }),
    usePKCE: true,
    responseType: Platform.select({
      web: 'token',
      default: 'id_token'
    }),
    selectAccount: true
  });

  const handleGoogleSignIn = async () => {
    try {
      const result = await promptAsync();
      
      if (result?.type === 'success') {
        const { authentication } = result;
        
        if (!authentication?.accessToken) {
          throw new Error('No access token received from Google');
        }

        const credential = GoogleAuthProvider.credential(
          Platform.select({
            web: null,
            default: authentication.idToken
          }),
          authentication.accessToken
        );

        const userCredential = await signInWithCredential(auth, credential);
        
        if (!userCredential?.user) {
          throw new Error('Failed to get user credentials from Firebase');
        }

        return userCredential;
      } else if (result?.type === 'error') {
        throw new Error('Google Sign-In was canceled or failed');
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

  return {
    handleGoogleSignIn
  };
};

export const getCurrentUser = () => {
  return auth.currentUser;
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

export { auth, db, onAuthStateChanged, GOOGLE_CLIENT_IDS };