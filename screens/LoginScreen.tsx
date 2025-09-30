import { View, Text, Image, ScrollView, Alert, StyleSheet, TouchableOpacity, Platform, TextInput } from 'react-native';
import { useState, useRef } from 'react';
import { router } from 'expo-router';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { Colors } from '../constants/Theme';
import { API_URL } from '../config/env';
import { User } from '../models/User';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const authInProgressRef = useRef<boolean>(false);
  
  // Function to verify user against the SQLite database
  const verifyUser = async (email: string, password: string): Promise<VerificationResponse> => {
    const maxRetries = 3;
    let retryCount = 0;
    
    while (retryCount < maxRetries) {
      try {
        console.log(`[LoginScreen] Verifying user with email: ${email} (Attempt ${retryCount + 1}/${maxRetries})`);
        console.log(`[LoginScreen] API URL: ${API_URL}`);
        
        // Normalize the email (trim and lowercase)
        const normalizedEmail = email.trim().toLowerCase();
        console.log(`[LoginScreen] Normalized email for verification: ${normalizedEmail}`);
        
        const response = await fetch(`${API_URL}/api/users/verify`, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            email: normalizedEmail,
            password: password
          })
        });
        
        console.log('[LoginScreen] Verification response status:', response.status);
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('[LoginScreen] Verification failed:', errorData);
          throw new Error(errorData.message || 'Invalid email or password');
        }
        
        const data = await response.json() as VerificationResponse;
        console.log('[LoginScreen] Verification successful with role:', data.role);
        
        if (!data.role) {
          console.error('[LoginScreen] No role returned from verification');
          throw new Error('No role assigned to user');
        }
        
        return data;
      } catch (error) {
        console.error(`[LoginScreen] Error verifying user (Attempt ${retryCount + 1}/${maxRetries}):`, error);
        
        if (error instanceof Error && error.message.includes('Unable to connect')) {
          if (retryCount < maxRetries - 1) {
            retryCount++;
            console.log(`[LoginScreen] Retrying in 1 second... (${retryCount}/${maxRetries})`);
            await new Promise(resolve => setTimeout(resolve, 1000));
            continue;
          }
          throw new Error('Server connection error. Please make sure the backend server is running and accessible.');
        }
        throw error;
      }
    }
    
    throw new Error('Maximum retry attempts reached. Please try again later.');
  };

  // Handle login authentication and navigation
  const handleLogin = async (): Promise<void> => {
    if (authInProgressRef.current) {
      console.log('[LoginScreen] Auth already in progress, ignoring request');
      return;
    }
    
    try {
      authInProgressRef.current = true;
      setLoading(true);
      setError('');
      
      if (!email || !password) {
        throw new Error('Please enter both email and password');
      }
      
      console.log('[LoginScreen] Attempting to verify user:', email);
      const verification = await verifyUser(email, password);
      console.log('[LoginScreen] Verification response:', verification);
      
      if (verification.allowed) {
        // Create a proper User object
        const userData: User = {
          id: verification.user.id,
          email: verification.user.email,
          name: verification.user.name,
          role: verification.role as 'user' | 'admin',
          password: '', // Not storing password
          createdAt: verification.user.createdAt || new Date().toISOString(),
          updatedAt: verification.user.updatedAt || new Date().toISOString()
        };
        
        console.log('[LoginScreen] Storing user data:', userData);
        
        // Store user data and role in AsyncStorage
        try {
          // Validate user data before storing
          if (!userData.id || !userData.email || !userData.name || !userData.role) {
            throw new Error('Invalid user data format');
          }
          
          console.log('[LoginScreen] Storing user data in AsyncStorage:', userData);
          await Promise.all([
            AsyncStorage.setItem('user_data', JSON.stringify(userData)),
            AsyncStorage.setItem('user_role', verification.role)
          ]);
          
          // Verify the data was stored correctly
          const [storedData, storedRole] = await Promise.all([
            AsyncStorage.getItem('user_data'),
            AsyncStorage.getItem('user_role')
          ]);
          
          if (!storedData || !storedRole) {
            throw new Error('Failed to verify stored data');
          }
          
          console.log('[LoginScreen] Successfully stored and verified user data');
          
          // Wait for AsyncStorage to complete and React Query to pick up changes
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Redirect based on role
          if (verification.role === 'admin') {
            console.log('[LoginScreen] Admin detected - Redirecting to admin dashboard');
            router.replace('/(admin)/manager');
          } else {
            console.log('[LoginScreen] User detected - Redirecting to user home');
            router.replace('/(tabs)/home');
          }
        } catch (error) {
          console.error('[LoginScreen] Error storing user data:', error);
          throw new Error('Failed to store user data');
        }
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (error) {
      console.error('[LoginScreen] Login error:', error);
      if (error instanceof Error) {
        if (error.message.includes('Unable to connect')) {
          setError('Server connection error. Please make sure the backend server is running and accessible.');
        } else {
          setError(error.message);
        }
      } else {
        setError('Login failed');
      }
    } finally {
      setLoading(false);
      authInProgressRef.current = false;
    }
  };

  // Handle account request
  const handleRequestAccount = (): void => {
    Alert.alert(
      'Request New Account',
      'Please contact your administrator to create an account.',
      [{ text: 'OK', style: 'default' }]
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
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
              />
              <Button
                title={loading ? "Signing in..." : "Log in"}
                color={Colors.light.buttonPrimary}
                width="100%"
                style={styles.button}
                onPress={handleLogin}
                disabled={loading}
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

// Styles remain the same as original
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
    ...Platform.select({
      web: {
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5
      }
    })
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
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 25,
    paddingHorizontal: 20,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
});

export default LoginScreen;
