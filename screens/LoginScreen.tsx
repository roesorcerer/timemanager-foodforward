import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Alert } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth, GOOGLE_CLIENT_IDS } from '../config/firebase';
import { Colors } from '../constants/Theme';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { router } from 'expo-router';
import { makeRedirectUri } from 'expo-auth-session';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { API_URL } from '../config/env';

//WebBrowser.maybeCompleteAuthSession();

const LoginScreen = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectUri = "https://auth.expo.io/@roesorcerer/myapp1";

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    scopes: ['profile', 'email'],
    redirectUri,
  });
  console.log("Using redirect URI:", redirectUri);


    useEffect(() => {
      const signInWithGoogle = async () => {
        if (response?.type === 'success') {
          console.log('✅ Google Auth Response:', response);
          const { authentication } = response;
          const credential = GoogleAuthProvider.credential(null, authentication?.accessToken);
          
          try {
            setLoading(true);
            const userCred = await signInWithCredential(auth, credential);
            const { uid, displayName, email, photoURL } = userCred.user;
            console.log('✅ Firebase User:', userCred.user);
    
            // Only register if not already in SQLite
            await ensureUserRegistered({
              id: uid,
              name: displayName || '',
              email: email || '',
              profilePic: photoURL || '',
            });
    
            const isAllowed = await checkAllowedUser(uid);
            if (!isAllowed) {
              Alert.alert('Access Denied', 'User not allowed to log in.');
              return;
            }
    
            const isAdmin = await checkIsAdmin(uid);
            router.replace(isAdmin ? '/manager' : '/home');
          } catch (err: any) {
            setError('Google login failed: ' + err.message);
          } finally {
            setLoading(false);
          }
        } else if (response?.type === 'error') {
          setError('Google login canceled or failed.');
        }
      };
    
      signInWithGoogle();
    }, [response]);
    

  async function checkAllowedUser(uid: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/users/${uid}`);
      return response.ok;
    } catch (err) {
      console.error('Error checking allowed user:', err);
      return false;
    }
  }

  async function checkIsAdmin(uid: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/users/${uid}`);
      const data = await response.json();
      return data?.role === 'admin';
    } catch {
      return false;
    }
  }

  //handle login defaulting to test user 
  const handleEmailLogin = async () => {
    try {
      setLoading(true);
      const email = 'strat238@d.umn.edu'; //change for user tyoe 
      const password = 'Password';
  
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const { uid, displayName, photoURL } = userCred.user;
  
      // Only register if not already in SQLite
      await ensureUserRegistered({
        id: uid,
        name: displayName || 'Test User',
        email,
        profilePic: photoURL || '',
      });
  
      const isAllowed = await checkAllowedUser(uid);
      if (!isAllowed) {
        Alert.alert('Access Denied', 'User not allowed to log in.');
        return;
      }
  
      const isAdmin = await checkIsAdmin(uid);
      router.replace(isAdmin ? '/(admin)/manager' : '/(tabs)/home');
    } catch (err: any) {
      setError(`Email login failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  

  const handleRequestAccount = () => {
    Alert.alert(
      'Request New Account',
      'A notification will be sent to the administrator.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Request',
          onPress: () => {
            Alert.alert('Request Sent', 'The administrator has been notified.');
          },
        },
      ]
    );
  };
//check if registered 
  async function ensureUserRegistered(user: {
    id: string;
    name: string;
    email: string;
    profilePic?: string;
  }) {
    const alreadyExists = await checkAllowedUser(user.id);
    if (!alreadyExists) {
      await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...user,
          role: 'user', // default if new
        }),
      });
    }
  }
  

  return (
    <Screen>
      <View>
        <ScrollView>
          <View className="flex-1 w-full items-center justify-center px-4 py-4">
            <View className="mb-6">
              <Image
                source={require('../assets/images/logo.jpeg')}
                className="w-full aspect-[100] rounded-xl"
                resizeMode="contain"
              />
            </View>

            <Text className="text-4xl font-bold text-center text-gray-800 mb-2">
              🍳FoodForward TimeManagement
            </Text>
            <Text className="text-base text-gray-600 text-center mb-4">
              Log your work hours effortlessly
            </Text>

            {error ? (
              <Text className="text-red-600 text-center mb-3">{error}</Text>
            ) : null}

            <View className="w-full items-center mb-4">
              <Button
                title="Sign in with Email (Test)"
                onPress={handleEmailLogin}
                color={Colors.light.buttonSecondary}
                width="80%"
              />
            </View>

            <View className="w-full items-center pt-10">
              <Button
                title="Request New Account"
                onPress={handleRequestAccount}
                color={Colors.light.buttonSecondary}
                width="40%"
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

export default LoginScreen;
