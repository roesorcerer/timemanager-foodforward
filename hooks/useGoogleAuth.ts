import { useState } from 'react';
import { GoogleAuthProvider, signInWithCredential, signOut, Auth, signInWithPopup, UserCredential } from 'firebase/auth';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { auth } from '../config/firebase';
import { GOOGLE_CLIENT_IDS } from '../config/firebase';
import { router } from 'expo-router';
import { Platform } from 'react-native';

export const useGoogleAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  console.log('Initializing useGoogleAuth hook');
  console.log('Platform:', Platform.OS);

  // Only log the web client ID since we're focusing on web for now
  console.log('Web Client ID:', GOOGLE_CLIENT_IDS.webClientId);

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    webClientId: GOOGLE_CLIENT_IDS.webClientId,
    scopes: ['profile', 'email'],
    responseType: 'id_token'
  });

  const handleGoogleSignIn = async (): Promise<UserCredential | undefined> => {
    try {
      console.log('Starting handleGoogleSignIn');
      
      setLoading(true);
      setError(null);

      // For web, use Firebase's built-in Google sign-in
      if (Platform.OS === 'web') {
        console.log('Using web authentication flow');
        
        // Initialize the provider
        const provider = new GoogleAuthProvider();
        provider.addScope('profile');
        provider.addScope('email');
        
        // Set custom parameters
        provider.setCustomParameters({
          prompt: 'select_account',
          login_hint: ''
        });

        try {
          console.log('Attempting Firebase popup sign-in');
          const result = await signInWithPopup(auth, provider);
          console.log('Firebase web sign-in successful:', result.user.email);
          return result;
        } catch (error: any) {
          console.error('Firebase popup sign-in error:', {
            code: error.code,
            message: error.message,
            details: error
          });
          
          if (error.code === 'auth/popup-closed-by-user') {
            console.log('User closed the popup');
            return undefined;
          }
          
          // Check for specific error types
          if (error.code === 'auth/unauthorized-domain') {
            throw new Error('This domain is not authorized for Google Sign-In. Please check Firebase Console settings.');
          }
          
          if (error.code === 'auth/internal-error') {
            console.error('Internal auth error details:', error);
          }
          
          throw error;
        }
      } else {
        // For native platforms
        if (!request) {
          throw new Error('Google sign-in request not ready');
        }

        console.log('Using native authentication flow');
        const result = await promptAsync();
        console.log('Expo auth session result:', result.type);
        
        if (result.type === 'success') {
          const { id_token } = result.params;
          if (!id_token) {
            throw new Error('No ID token received from Google');
          }
          
          const credential = GoogleAuthProvider.credential(id_token);
          return await signInWithCredential(auth, credential);
        } else if (result.type === 'error') {
          throw new Error(result.error?.message || 'Google sign-in failed');
        }
      }
    } catch (err) {
      console.error('Google sign-in error:', err);
      setError(err instanceof Error ? err.message : 'Failed to sign in with Google');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    handleGoogleSignIn,
    loading,
    error,
    request
  };
}; 