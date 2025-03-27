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
    // The IDs above are placeholders - you need to get the real values from Google Cloud Console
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
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Image source={require('../assets/images/logo.jpeg')} style={styles.logo} resizeMode='contain'/>
        </View>

        <View style={styles.titleContainer}>
          <Text style={[GlobalStyles.headingText, styles.titleText]}>🍳FoodForward TimeManagement</Text>
        </View>  
        
        <Text style={[GlobalStyles.bodyText]}>Log your work hours effortlessly</Text>
        
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <View style={styles.buttonContainer}>
          <Button 
            title={loading ? "Signing in..." : "Sign in with Google"} 
            onPress={handleSignIn}
            
          />
        </View>

        <Button
          title="New Account"
          onPress={() => console.log("Navigate to new account")}
          color={Colors.light.buttonSecondary}
          width="80%"
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 200,
    height: 200,
    borderRadius: 8,
  },
  titleContainer: {
    marginBottom: 8,
  },
  titleText: {
    fontSize: 28,
    lineHeight: 34,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    position: 'relative',
    marginVertical: 20,
  },
  errorText: {
    color: 'red',
    marginVertical: 10,
    textAlign: 'center',
  }
});

export default LoginScreen;