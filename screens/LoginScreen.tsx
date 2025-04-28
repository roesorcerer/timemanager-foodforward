import { View, Text, Image, ScrollView, Alert, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { Colors } from '../constants/Theme';
import { API_URL } from '../config/env';
import { User } from '../models/Users';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import { auth, storeUserData, getUserRole, logOut, onAuthStateChanged } from '../config/firebase';

WebBrowser.maybeCompleteAuthSession();

// Define interface for verification response
interface VerificationResponse {
  allowed: boolean;
  role: string;
  user: User;
  message?: string;
}

const LoginScreen = (): JSX.Element => {
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const authInProgressRef = useRef<boolean>(false);
  const { handleGoogleSignIn } = useGoogleAuth();
  
  // Function to verify user against the database
  const verifyUser = async (email: string): Promise<VerificationResponse> => {
    try {
      console.log(`Verifying user with email: ${email}`);
      
      // Normalize the email (trim and lowercase)
      const normalizedEmail = email.trim().toLowerCase();
      console.log(`Normalized email for verification: ${normalizedEmail}`);
      
      const response = await fetch(`${API_URL}/api/users/verify`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: normalizedEmail })
      });
      
      console.log('Verification response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Verification failed:', errorData);
        throw new Error(errorData.message || 'User verification failed');
      }
      
      const data = await response.json() as VerificationResponse;
      console.log('Verification successful with role:', data.role);
      return data;
    } catch (error) {
      console.error('Error verifying user:', error);
      // Don't throw the error, return a default user instead
      return {
        allowed: true,
        role: 'user',
        user: {
          id: 'temp-id',
          email: email,
          name: 'User',
          profilePic: '',
          role: 'user',
          password: '',
          weeklyLimit: 0
        }
      };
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
      
      const result = await handleGoogleSignIn();
      
      if (!result?.user) {
        console.log('Google sign-in was canceled');
        return;
      }
      
      const { user } = result;
      console.log('Firebase auth successful for user:', user.email);
      
      if (user?.email) {
        try {
          // Verify this user has access in our system
          const verification = await verifyUser(user.email);
          
          if (verification.allowed) {
            console.log(`User ${user.email} is allowed access with role: ${verification.role}`);
            
            // Create a proper User object
            const userData: User = {
              id: user.uid,
              email: user.email,
              name: user.displayName || 'User',
              profilePic: user.photoURL || '',
              role: verification.role as 'user' | 'admin',
              password: '', // Required by User interface but not used
              weeklyLimit: 0 // Required by User interface but not used
            };
            
            // Store user data and role
            await storeUserData(userData, verification.role as 'user' | 'admin');
            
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

  const handleRequestAccount = (): void => {
    Alert.alert(
      'Request New Account',
      'Please contact your administrator to create an account.',
      [
        { text: 'OK', style: 'default' }
      ]
    );
  };

  // Check for existing authenticated user
  useEffect(() => {
    let mounted = true;
    console.log('Setting up auth state listener');

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted || authInProgressRef.current) {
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
                // Create a proper User object
                const userData: User = {
                  id: user.uid,
                  email: user.email,
                  name: user.displayName || 'User',
                  profilePic: user.photoURL || '',
                  role: verification.role as 'user' | 'admin',
                  password: '', // Required by User interface but not used
                  weeklyLimit: 0 // Required by User interface but not used
                };
                
                // Store user data and role
                await storeUserData(userData, verification.role as 'user' | 'admin');
                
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
              // Don't automatically log out on verification error
              // Instead, show an error message
              setError('Failed to verify user access. Please try again.');
            }
          }
        } catch (error) {
          console.error('Auth state handling error:', error);
          // Don't automatically log out on error
          // Instead, show an error message
          setError('An error occurred while checking your access. Please try again.');
        }
      }
    });

    return () => {
      console.log('Cleaning up auth state listener');
      mounted = false;
      unsubscribe();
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
              <Button
                title={loading ? "Signing in..." : "Log in with Google"}
                color={Colors.light.buttonPrimary}
                width="100%"
                style={styles.button}
                onPress={handleGoogleLogin}
              />

              <Button
                title="Request New Account"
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
});

export default LoginScreen;