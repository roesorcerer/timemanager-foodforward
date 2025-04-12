import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Alert } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { GoogleAuthProvider, signInWithCredential, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db, GOOGLE_CLIENT_IDS } from '../config/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Colors } from '../constants/Theme';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { router } from 'expo-router';
import * as AuthSession from 'expo-auth-session';
import axios from 'axios';

WebBrowser.maybeCompleteAuthSession();

const DEBUG_AUTH = true;

const LoginScreen = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectUri = 'https://auth.expo.io/@roesorcerer/myapp1/';
  
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    scopes: ['profile', 'email'],
    redirectUri,
  });

  
  async function checkAllowedUser(uid: string): Promise<boolean> {
    try {
      const backendUrl = 'http://10.41.25.237:3000'; 
      const response = await fetch(`${backendUrl}/users/${uid}`);
      if (!response.ok) {

        return false;
      }
      const userData = await response.json();
      return userData ? true : false;
    } catch (err) {
      console.error('Error checking allowed user:', err);
      return false;
    }
  }


  async function registerUserWithSQLite(userCred: any) {

  }


  const handleEmailLogin = async () => {
    try {
      setLoading(true);
      

      const email = 'test@test.com';
      const password = 'test123';
      
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;

      const isAllowed = await checkAllowedUser(uid);
      if (!isAllowed) {
        Alert.alert('Access Denied', 'User not allowed to log in.');
        setLoading(false);
        return;
      }

      router.replace('/home');
      
    } catch (error) {
      const err = error as { message?: string };
      setError(`Email login failed: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAccount = () => {
    Alert.alert(
      "Request New Account",
      "A notification will be sent to the administrator. They will contact you to set up your account.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Send Request", 
          onPress: () => {
            Alert.alert("Request Sent", "The administrator has been notified of your request.");
          }
        }
      ]
    );
  };

  return (
    <Screen>
      <View>
        <ScrollView>
          <View className="flex-1 w-full items-center justify-center px-4 py-4">
            {/* Logo */}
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
                color={Colors.light.buttonPrimary}
                width="80%"
              />
            </View>

            <View style={{ flex: 1 }}>
              {/* Spacer to push button to bottom */}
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
