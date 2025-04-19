import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  getAuth
} from 'firebase/auth';
import { 
  getFirestore,
  connectFirestoreEmulator
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBX3BWLZKtacinpS_3POwEAOxUod0LD3ts",
  authDomain: "time-manager-a7c49.firebaseapp.com",
  projectId: "time-manager-a7c49",
  storageBucket: "time-manager-a7c49.appspot.com",
  messagingSenderId: "939560089642",
  appId: "1:939560089642:web:8e86ea38cbc5b2ff4bab53",
  measurementId: "G-QB5T2RJQHD"
};

export const GOOGLE_CLIENT_IDS = {
  webClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com',
  androidClientId: '683097027536-ff8phgqhgume8ukh8koq49snpth41d3t.apps.googleusercontent.com',
  iosClientId: '939560089642-iosClientID.apps.googleusercontent.com',
  expoClientId: '683097027536-ntsbi26rl9729lbvah7g1krhk11977b9.apps.googleusercontent.com',
};

const app = initializeApp(firebaseConfig);

// Set up auth with persistence for mobile platforms, but use regular auth for web
var auth = getAuth(app);
if (Platform.OS !== 'web') {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
  } catch (error) {
    // If auth is already initialized (can happen with hot reloading)
    console.log('Auth already initialized, using existing instance');
    auth = getAuth(app);
  }
} else {
  auth = getAuth(app);
}

export { auth };

export const db = getFirestore(app);
export const googleProvider = Platform.OS === 'web' ? new GoogleAuthProvider() : null;

export const registerWithEmail = (email: string, password: string, auth: any) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const loginWithEmail = (email: string, password: string, auth: any) => {
  return signInWithEmailAndPassword(auth, email, password);
};