import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Alert, Platform, StyleSheet, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithCustomToken,
} from 'firebase/auth';
import { auth, GOOGLE_CLIENT_IDS, useGoogleAuth, onAuthStateChanged, logOut } from '../config/firebase';
import { Colors } from '../constants/Theme';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { router } from 'expo-router';
import { API_URL } from '../config/env';

WebBrowser.maybeCompleteAuthSession();

const LoginScreen = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthInProgress, setIsAuthInProgress] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { handleGoogleSignIn } = useGoogleAuth();

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.webClientId,
    iosClientId: GOOGLE_CLIENT_IDS.iosClientId,
    androidClientId: GOOGLE_CLIENT_IDS.androidClientId,
    scopes: ['profile', 'email'],
    redirectUri: Platform.select({
      web: 'https://auth.expo.io/@roesorcerer/myapp1',
      default: 'com.googleusercontent.apps.683097027536-ntsbi26rl9729lbvah7g1krhk11977b9:/oauth2redirect/google'
    }),
    usePKCE: true,
    responseType: 'token',
    selectAccount: true
  });

  const verifyUser = async (email: string) => {
    try {
      const response = await fetch(`${API_URL}/users/verify-email`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });
      
      if (!response.ok) {
        throw new Error('User verification failed');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error verifying user:', error);
      throw error;
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const userCredential = await handleGoogleSignIn();
      
      if (userCredential) {
        const user = userCredential.user;
        const email = user.email;
        
        if (!email) {
          throw new Error('No email found in Google account');
        }

        console.log('Google Sign-In successful, verifying email:', email);
        
        try {
          const verification = await verifyUser(email);
          console.log('User verification result:', verification);
          
          if (verification.allowed) {
            if (verification.role === 'admin') {
              router.replace('/manager');
            } else {
              router.replace('/home');
            }
          } else {
            await logOut();
            Alert.alert(
              'Access Denied',
              'Your email is not authorized to access this application. Please contact your administrator.'
            );
          }
        } catch (error) {
          console.error('Verification error:', error);
          await logOut();
          Alert.alert(
            'Error',
            'Failed to verify your access. Please try again later or contact your administrator.'
          );
        }
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      Alert.alert(
        'Error',
        'Failed to sign in with Google. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle existing auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email) {
        try {
          const verification = await verifyUser(user.email);
          if (verification.allowed) {
            if (verification.role === 'admin') {
              router.replace('/manager');
            } else {
              router.replace('/home');
            }
          } else {
            await logOut();
          }
        } catch (error) {
          console.error('Auth state verification error:', error);
          await logOut();
        }
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const signInWithGoogle = async () => {
      if (response?.type === 'success') {
        try {
          setLoading(true);
          setError('');
          
          const { authentication } = response;
          if (!authentication?.accessToken) {
            throw new Error('No access token received from Google');
          }

          console.log('Google Auth Response:', response);
          console.log('Access Token:', authentication.accessToken);

          const credential = GoogleAuthProvider.credential(null, authentication.accessToken);
          const userCred = await signInWithCredential(auth, credential);
          
          if (!userCred?.user) {
            throw new Error('Failed to get user credentials from Firebase');
          }

          console.log('Firebase User:', userCred.user);

          const { uid } = userCred.user;
          
          // Check if user is allowed to access the app
          const isAllowed = await checkAllowedUser(uid);
          if (!isAllowed) {
            throw new Error('User not allowed to access the application');
          }

          // Check admin status and redirect accordingly
          const isAdmin = await checkIsAdmin(uid);
          console.log('User is admin:', isAdmin);
          
          if (isAdmin) {
            router.replace('/(admin)/manager');
          } else {
            router.replace('/(tabs)/home');
          }
          
        } catch (err: any) {
          console.error('Google Sign-In Error:', err);
          setError(err.message || 'Failed to sign in with Google');
          Alert.alert('Error', err.message || 'Failed to sign in with Google');
        } finally {
          setLoading(false);
        }
      } else if (response?.type === 'error') {
        console.error('Google Auth Error:', response.error);
        setError('Google Sign-In was canceled or failed');
        Alert.alert('Error', 'Google Sign-In was canceled or failed');
      }
    };

    if (response) {
      signInWithGoogle();
    }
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

  const handleRequestAccount = () => {
    Alert.alert(
      'Request New Account',
      'Please contact your administrator to create an account.',
      [
        { text: 'OK', style: 'default' }
      ]
    );
  };

  return (
    <Screen style={styles.screen}>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/images/logo.jpeg')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.title}>
              FoodForward{'\n'}TimeTrack
            </Text>
            
            <Text style={styles.subtitle}>
              Log your work hours effortlessly
            </Text>

            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            <View style={styles.buttonContainer}>
              <Button
                title={loading ? "Signing in..." : "Log in with Google"}
                color={Colors.light.buttonPrimary}
                width="100%"
                style={styles.button}
                onPress={handleGoogleLogin}
              />

              <Button
                title="New Account"
                onPress={handleRequestAccount}
                color={Colors.light.buttonSecondary}
                width="100%"
                style={styles.button}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#1a1a1a',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#f5f0ec',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  logoContainer: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#002642',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: Platform.select({
      ios: 'System',
      android: 'Roboto',
      default: 'Arial'
    }),
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  button: {
    borderRadius: 25,
    paddingVertical: 15,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
  googleButton: {
    borderRadius: 25,
    paddingVertical: 15,
  },
});

export default LoginScreen;
