// screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { GlobalStyles, Colors } from '../constants/Theme';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { router } from 'expo-router'; 


// Initialize web browser
WebBrowser.maybeCompleteAuthSession();

const LoginScreen = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Set up Google Auth with BOTH client IDs
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: '939560089642-add_android_client_id_here.apps.googleusercontent.com', 
    webClientId: '939560089642-add_web_client_id_here.apps.googleusercontent.com',
    // The IDs above are placeholders
  });

  // Handle the auth response
  React.useEffect(() => {
    if (response?.type === 'success') {
      setLoading(true);
      const { id_token } = response.params;
      
      // Sign in to Firebase
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential)
        .then(() => {
          console.log('✅ Sign-in successful!');
          setLoading(false);
          router.replace('/(tabs)/home');
        })
        .catch((error) => {
          console.error('❌ Sign-in error:', error);
          setError('Authentication failed. Please try again.');
          setLoading(false);
        });
    }
  }, [response]);

  const handleSignIn = async () => {
    setError('');
    try {
      setLoading(true);
      await promptAsync();
    } catch (err) {
      console.error('Sign-in error:', err);
      setError('Google Sign-In failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Screen>
      {/* Container */}
      <View className="flex-1 w-full items-center justify-center px-6">
        
        {/* Image - HeroCard */}
        <View className="w-full mb-4">
        <Image
            source={require('../assets/images/logo.jpeg')}
            className="w-full aspect-[1.25] rounded-xl"
            resizeMode="contain"
          />
        </View>

       {/* Title */}
       <Text className="text-4xl font-bold text-center text-gray-800 mb-2">
            🍳FoodForward TimeManagement
          </Text>
        
        {/* Subtitle */}
        <Text className="text-base text-gray-600 text-center mb-4">Log your work hours effortlessly</Text>
        
        {/* Error */}
        {error ? <Text className="text-red-600 text-center mb-3">{error}</Text> : null}

        {/* Google Sign-In Button */}
        <View className="w-full items-center mb-4">
          <Button 
            title={loading ? "Signing in..." : "Sign in with Google"} 
            onPress={handleSignIn}
            
          />
        </View>

        {/* New Account Button */}
        <View className="w-full items-center">
        <Button
          title="New Account"
          onPress={() => console.log("Navigate to new account")}
          color={Colors.light.buttonSecondary}
          width="80%"
        />
        </View>
      </View>
    </Screen>
  );
};


export default LoginScreen;