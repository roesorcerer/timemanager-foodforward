import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Alert  } from 'react-native';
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

WebBrowser.maybeCompleteAuthSession();

const DEBUG_AUTH = true;

const LoginScreen = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);


  const redirectUri = 'https://auth.expo.io/@roesorcerer/myapp1/';
  


  useEffect(() => {
    
  }, []);

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    scopes: ['profile', 'email'],
    redirectUri
  });

  useEffect(() => {
    if (!response) return;
    
    const handleLogin = async () => {
      
      
      if (response.type === 'success') {
        try {
          setLoading(true);
          
          
    
          if (!response.authentication) {
            throw new Error('No authentication data received');
          }
          
        
          const { idToken, accessToken } = response.authentication;
          
          
          if (!idToken) {
            throw new Error('No ID token received from Google');
          }
          
          try {
        
            
            const credential = GoogleAuthProvider.credential(idToken, accessToken);
            
          
           
            const userCred = await signInWithCredential(auth, credential);
           
            
          
            const userRef = doc(db, 'users', userCred.user.uid);
            let role = 'user';
            
            const userSnap = await getDoc(userRef);
            if (!userSnap.exists()) {
             
              await setDoc(userRef, {
                name: userCred.user.displayName || 'Anonymous',
                email: userCred.user.email,
                role: 'user',
                profilePic: userCred.user.photoURL || '',
                createdAt: new Date(),
              });
            } else {
              
              role = userSnap.data()?.role || 'user';
            }          
            
           
            setTimeout(() => {
              if (role === 'admin') {
               
                router.replace('/manager');
              } else {
                
                router.replace('/home');
              }
            }, 500);
            
          } catch (error) {
            const firebaseError = error as { message?: string };
            
            setError(`Firebase authentication failed: ${firebaseError.message || 'Unknown error'}`);
          }
        } catch (error) {
          const err = error as { message?: string };
          
          setError(`Login failed: ${err.message || 'Unknown error'}`);
        } finally {
          setLoading(false);
        }
      } else if (response.type === 'error') {
       
        setError(`Google sign-in error: ${response.error?.message || 'Unknown error'}`);
        setLoading(false);
      }
    };
    
    handleLogin();
  }, [response]);

  
  const handleEmailLogin = async () => {
    try {
      setLoading(true);
     
      
      //test information for now 
      const email = 'test@test.com'; 
      const password = 'test123';  
      
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const userId = userCred.user.uid;
     
      
      // Check user role in Firestore
      const userRef = doc(db, 'users', userCred.user.uid);
      const userSnap = await getDoc(userRef);
      
      let role = 'user';
      
      if (!userSnap.exists()) {
       
        await setDoc(userRef, {
          name: email.split('@')[0],
          email,
          role: 'admin', //change here for different roles 
          createdAt: new Date(),
        });
      } else {
       
        role = userSnap.data()?.role || 'user';
      }
      
     
      if (role === 'admin') {
        router.replace('/manager');
        params: {userId};
      } else {
        router.replace('/home');
        params: {userId};
      }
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
          <View className=" mb-6">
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