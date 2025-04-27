import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, ScrollView, Alert, Platform, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import {
  auth,
  onAuthStateChanged,
  logOut,
  useGoogleAuth,
  storeUserData,
  getUserData,
  getUserRole,
  loginWithEmail,
  //UserData not used 
} from '../config/firebase';
import { Colors } from '../constants/Theme';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { API_URL } from '../config/env';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

WebBrowser.maybeCompleteAuthSession();

// Define interface for verification response
interface VerificationResponse {
  allowed: boolean;
  role: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    profilePic?: string;
  };
  message?: string;
}

// Constants for Expo Go fallback
const EXPO_GO_USERS: Record<string, { password: string; role: string, userName: string }> = {
  'astratt89@gmail.com': {
    password: '123456', 
    role: 'admin',
    userName: 'Rowan Admin'
  },
  'rowan@foodforward.com': {
    password: '123456', 
    role: 'user',
    userName: 'Rowan User'
  },
  // Add more users as needed
};

const LoginScreen: React.FC = () => {
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showFallbackLogin, setShowFallbackLogin] = useState<boolean>(false);
  const authInProgressRef = useRef<boolean>(false);
  const { promptAsync } = useGoogleAuth();
  
  // Force logout when the component mounts
  useEffect(() => {
    const resetAuth = async (): Promise<void> => {
      try {
        console.log('Resetting auth state on LoginScreen mount');
        // Only clear Firebase auth, not the mock user data
        await logOut();
      } catch (error) {
        console.error('Error during auth reset:', error);
      }
    };
    
    resetAuth();
    
    // Clear any navigation history to prevent back navigation
    if (router.canGoBack()) {
      router.replace('/');
    }
  }, []);

  // Function to verify user against the database
  const verifyUser = async (email: string): Promise<VerificationResponse> => {
    try {
      console.log('Verifying user with email:', email);
      const normalizedEmail = email.toLowerCase().trim();
      console.log('Normalized email for verification:', normalizedEmail);
      console.log('Attempting to connect to backend at:', API_URL);

      const response = await axios.post(`${API_URL}/api/users/verify`, {
        email: normalizedEmail
      }, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Backend verification response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error verifying user with backend:', error);
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          throw new Error(`Backend verification timed out. Please check:\n1. Your backend server is running\n2. Your device is on the same network as the server\n3. The IP address ${API_URL} is correct`);
        } else if (error.response) {
          console.error('Backend error response:', error.response.data);
          throw new Error(`Backend error: ${error.response.data.message || 'Unknown error'}`);
        } else if (error.request) {
          console.error('No response received from backend');
          throw new Error(`Could not connect to the backend server at ${API_URL}.\nPlease check:\n1. Your backend server is running\n2. Your device is on the same network as the server\n3. The IP address is correct`);
        }
      }
      throw error;
    }
  };

  // Handle Google login
  const handleGoogleLogin = async (): Promise<void> => {
    if (authInProgressRef.current) {
      console.log('Auth already in progress, ignoring request');
      return;
    }
    
    try {
      authInProgressRef.current = true;
      setLoading(true);
      setError('');
      
      console.log('Starting Google login process');
      
      // Use our single authentication method that works on both web and native
      const userCredential = await promptAsync();
      
      if (!userCredential) {
        console.log('Google sign-in was canceled');
        return;
      }
      
      const { user } = userCredential;
      console.log('Firebase auth successful for user:', user.email);
      
      if (user?.email) {
        try {
          // Verify this user has access in our system
          const verification = await verifyUser(user.email);
          
          if (verification.allowed) {
            console.log(`User ${user.email} is allowed access with role: ${verification.role}`);
            
            // Store user data and role
            await storeUserData({
              id: user.uid,
              email: user.email,
              name: user.displayName || 'User',
              profilePic: user.photoURL || ''
            }, verification.role);
            
            // Clear any mock user data when using Google auth
            await AsyncStorage.removeItem('mock_user_data');
            
            // Redirect based on role
            if (verification.role === 'admin') {
              console.log('Redirecting to admin dashboard');
              router.replace('/(admin)/manager');
            } else {
              console.log('Redirecting to user dashboard');
              router.replace('/(tabs)/home');
            }
          } else {
            console.log(`User ${user.email} is not allowed access`);
            await logOut();
            Alert.alert(
              'Access Denied',
              'Your email is not authorized to access this application.'
            );
          }
        } catch (error: any) {
          console.error('Verification error:', error);
          await logOut();
          Alert.alert('Access Error', error.message || 'Failed to verify access. Please try again.');
        }
      } else {
        throw new Error('No email found in user credentials');
      }
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      setError(error.message || 'Failed to sign in with Google');
      Alert.alert('Sign-In Error', error.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
      authInProgressRef.current = false;
    }
  };

  // Check for existing authenticated user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Skip if we're in the middle of a login flow
      if (authInProgressRef.current) {
        return;
      }
      
      if (user && user.email) {
        console.log(`Auth state changed - user detected: ${user.email}`);
        
        try {
          // Check if we have stored role for this user
          const role = await getUserRole();
          
          // If we have a role stored, use it for routing
          if (role) {
            console.log(`Stored role found: ${role}`);
            
            if (role === 'admin') {
              console.log('Redirecting to admin dashboard from auth state');
              router.replace('/(admin)/manager');
            } else {
              console.log('Redirecting to user dashboard from auth state');
              router.replace('/(tabs)/home');
            }
          } else {
            // No stored role, verify against API
            console.log('No stored role, verifying with API');
            try {
              const verification = await verifyUser(user.email);
              
              if (verification.allowed) {
                // Store user data and role
                await storeUserData({
                  id: user.uid,
                  email: user.email,
                  name: user.displayName || 'User',
                  profilePic: user.photoURL || ''
                }, verification.role);
                
                // Route based on role from verification
                if (verification.role === 'admin') {
                  router.replace('/(admin)/manager');
                } else {
                  router.replace('/(tabs)/home');
                }
              } else {
                console.log('User not allowed, logging out');
                await logOut();
              }
            } catch (error) {
              console.error('Verification error:', error);
              await logOut();
            }
          }
        } catch (error) {
          console.error('Auth state handling error:', error);
          await logOut();
        }
      }
    });

    return () => {
      console.log('Cleaning up auth state listener');
      unsubscribe();
    };
  }, []);

  const handleRequestAccount = (): void => {
    Alert.alert(
      'Request New Account',
      'Please contact your administrator to create an account.',
      [
        { text: 'OK', style: 'default' }
      ]
    );
  };

  const handleFallbackLogin = async (): Promise<void> => {
    if (authInProgressRef.current) {
      console.log('Auth already in progress, ignoring request');
      return;
    }
    
    try {
      authInProgressRef.current = true;
      setLoading(true);
      setError('');
      
      if (!email || !password) {
        throw new Error('Please enter both email and password');
      }

      console.log('Starting fallback login process for:', email);
      
      // Add timeout for verification
      const verificationTimeout = setTimeout(() => {
        if (loading) {
          setError('Verification is taking too long. Please try again.');
          setLoading(false);
          authInProgressRef.current = false;
        }
      }, 10000); // 10 second timeout

      // Verify user first
      console.log('Verifying user with backend...');
      const verification = await verifyUser(email);
      clearTimeout(verificationTimeout);
      console.log('Verification result:', verification);
      
      if (!verification.allowed) {
        throw new Error('Your email is not authorized to access this application.');
      }

      // Login with email/password
      console.log('Attempting Firebase email/password login...');
      const userCredential = await loginWithEmail(email, password);
      console.log('Firebase login result:', userCredential);
      
      if (userCredential?.user) {
        console.log('Login successful, storing user data...');
        // Store user data and role
        await storeUserData({
          id: userCredential.user.uid,
          email: userCredential.user.email || email,
          name: userCredential.user.displayName || 'User',
          profilePic: userCredential.user.photoURL || ''
        }, verification.role);
        
        console.log('User data stored, redirecting...');
        // Redirect based on role
        if (verification.role === 'admin') {
          router.replace('/(admin)/manager');
        } else {
          router.replace('/(tabs)/home');
        }
      } else {
        throw new Error('Login failed - no user credential received');
      }
    } catch (error: any) {
      console.error('Fallback Login Error:', error);
      setError(error.message || 'Failed to sign in');
      Alert.alert('Sign-In Error', error.message || 'Failed to sign in');
    } finally {
      console.log('Cleaning up auth state...');
      setLoading(false);
      authInProgressRef.current = false;
    }
  };

  const handleExpoGoLogin = async (): Promise<void> => {
    try {
      setLoading(true);
      setError('');

      // Use the Expo Go user credentials
      const expoUser = EXPO_GO_USERS[email.toLowerCase()];
      if (!expoUser) {
        throw new Error('Invalid email or password');
      }

      if (password !== expoUser.password) {
        throw new Error('Invalid email or password');
      }

      // Create a mock user credential
      const mockUser = {
        uid: 'expo-go-user',
        email: email,
        displayName: expoUser.userName,
        photoURL: null
      };

      // Store user data with the correct role
      await storeUserData({
        id: mockUser.uid,
        email: mockUser.email,
        name: expoUser.userName,
        profilePic: mockUser.photoURL || ''
      }, expoUser.role);

      // Store mock user data in AsyncStorage for Expo Go
      await AsyncStorage.setItem('mock_user_data', JSON.stringify({
        id: mockUser.uid,
        email: mockUser.email,
        name: expoUser.userName,
        role: expoUser.role,
        profilePic: mockUser.photoURL || ''
      }));

      console.log('[Login] Stored user data with role:', expoUser.role);

      // Redirect based on role
      if (expoUser.role === 'admin') {
        console.log('[Login] Redirecting to admin dashboard');
        router.replace('/(admin)/manager');
      } else {
        console.log('[Login] Redirecting to user dashboard');
        router.replace('/(tabs)/home');
      }
    } catch (error: any) {
      console.error('Expo Go Login Error:', error);
      setError(error.message || 'Failed to sign in');
      Alert.alert('Sign-In Error', error.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  // Remove the resetAuth function since we don't want to clear user data on mount
  useEffect(() => {
    // Only clear user data if explicitly logging out
    const clearData = async () => {
      try {
        // Only clear Firebase auth, not the mock user data
        await logOut();
        console.log('User data cleared on logout');
      } catch (error) {
        console.error('Error clearing user data:', error);
      }
    };

    return () => {
      clearData();
    };
  }, []);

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
              {!showFallbackLogin ? (
                <>
                  <Button
                    title={loading ? "Signing in..." : "Log in with Google"}
                    color={Colors.light.buttonPrimary}
                    width="100%"
                    style={styles.button}
                    onPress={handleGoogleLogin}
                  />

                  {Platform.OS !== 'web' && (
                    <Button
                      title="Use Email Login"
                      onPress={() => setShowFallbackLogin(true)}
                      color={Colors.light.buttonSecondary}
                      width="100%"
                      style={styles.button}
                    />
                  )}

                  <Button
                    title="Request New Account"
                    onPress={handleRequestAccount}
                    color={Colors.light.buttonSecondary}
                    width="100%"
                    style={styles.button}
                  />
                </>
              ) : (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                  <Button
                    title={loading ? "Signing in..." : "Log in"}
                    color={Colors.light.buttonPrimary}
                    width="100%"
                    style={styles.button}
                    onPress={Platform.OS === 'web' ? handleFallbackLogin : handleExpoGoLogin}
                  />
                  <Button
                    title="Back to Google Login"
                    onPress={() => setShowFallbackLogin(false)}
                    color={Colors.light.buttonSecondary}
                    width="100%"
                    style={styles.button}
                  />
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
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
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
});

export default LoginScreen;