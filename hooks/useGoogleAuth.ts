import { GoogleAuthProvider, signInWithCredential, signInWithPopup } from 'firebase/auth';
import { Platform } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import { auth, GOOGLE_CLIENT_IDS } from '../config/firebase';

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
    prompt: 'select_account' as const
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
    handleGoogleSignIn
  };
}; 