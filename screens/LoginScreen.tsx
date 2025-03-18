// screens/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Platform  } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { signInWithPopup, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { auth } from '../config/firebase';
import { GlobalStyles, Colors, Fonts } from '../constants/Theme';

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
        //  Use Firebase Popup for authentication
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        console.log('✅ Google sign-in successful (Web)');
      } else {
        // Use Google Sign-In SDK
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

  const handleNewAccount = () => {
    console.log('Navigate to New Account screen');
  }
  
  return (

    
    <Screen>
      {/** Sscreen Container needs to move to Theme for Global Styles*/}
      <View style={styles.container}>
        <View style={styles.logoContainer}>
      <Image source={require('../assets/images/logo.jpeg')} style={styles.logo} resizeMode='contain'/>{/**Change to better image later*/}
      </View>


    {/**Container for Title and Desc text */}
    <View style={styles.titleContainer}>
      <Text style={[GlobalStyles.headingText, styles.titleText]}>🍳FoodForward TimeManagement</Text>
      </View>  
      
    <Text style={[GlobalStyles.bodyText]}>Log your work hours effortlessly</Text>{/**Description Text */}
    

    {/**Login Button */}
    <View style={styles.buttonContainer}>
      <Button title="Log in" onPress={handleGoogleSignIn}  />
      
      </View>

      <Button
        title="New Account"
        onPress={handleNewAccount}
        color={Colors.light.buttonSecondary}
        width="80%"/>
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
    width: 400,
    height: 400,
    borderRadius: 8,
  },
  titleContainer: {
    marginBottom: 8,
  },

  titleText: {
    fontSize: 36,
    lineHeight: 42,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    position: 'relative',
    marginVertical: 20,
  }
});

export default LoginScreen;
