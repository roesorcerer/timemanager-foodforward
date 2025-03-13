// screens/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, Image, Alert, Platform } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { signInWithPopup, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { auth } from '../config/firebase';

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: 'YOUR_WEB_CLIENT_ID', 
      offlineAccess: true,// Replace with your Firebase web client ID
    });
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      if (Platform.OS === 'web') {
        // ✅ Web: Use Firebase Popup for authentication
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        console.log('✅ Google sign-in successful (Web)');
      } else {
        // ✅ Native: Use Google Sign-In SDK
        await GoogleSignin.hasPlayServices();
        const userInfo = await GoogleSignin.signIn(); 
        const { idToken } = await GoogleSignin.getTokens(); 
  
        if (!idToken) {
          throw new Error('No ID token received from Google Sign-In.');
        }
  
        const googleCredential = GoogleAuthProvider.credential(idToken);
        await signInWithCredential(auth, googleCredential);
        console.log('✅ Google sign-in successful (Native)');
      }
    } catch (error) {
      console.error('❌ Google Sign-In Error:', error);
      setError('Google Sign-In failed. Please try again.');
    }
  };
  
  return (
    <Screen>
      <Image source={require('../assets/images/logo.jpeg')} style={{ width: 150, height: 150 }} />
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 10 }}>FoodForward TimeTrack</Text>
      <Text>Log your work hours effortlessly</Text>
      <Button title="Log in" onPress={handleGoogleSignIn} color="#4a90e2" />
    </Screen>
  );
};

export default LoginScreen;
