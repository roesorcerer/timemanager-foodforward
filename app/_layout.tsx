import { Slot, useRouter, useSegments } from 'expo-router';
import { StyleSheet, View, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import * as SplashScreen from 'expo-splash-screen';
import HeaderUserProvider from '@/context/HeaderUserContext';
import Constants from 'expo-constants';
import { Colors } from '../constants/Theme';
import { User } from '../models/User';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Check if we're running in Expo Go
const isExpoGo = __DEV__ && Constants.executionEnvironment === 'storeClient';

export default function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [userData, setUserData] = useState<User | null>(null);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // Initialize the app
    const init = async () => {
      try {
        // Load user data from localStorage
        const storedData = localStorage.getItem('user_data');
        const storedRole = localStorage.getItem('user_role');
        
        if (storedData && storedRole) {
          const data = JSON.parse(storedData);
          setUserData(data);
          console.log('Loaded user data:', data);
        }
        
        await new Promise(resolve => setTimeout(resolve, 500)); // Ensure minimum splash screen time
      } catch (e) {
        console.warn('Error initializing app:', e);
      } finally {
        setInitialized(true);
        await SplashScreen.hideAsync();
      }
    };

    init();
  }, []);

  const checkAuth = async () => {
    try {
      const storedRole = localStorage.getItem('user_role');
      const storedData = localStorage.getItem('user_data');
      console.log('User role:', storedRole);
      console.log('User data:', storedData);
      
      if (!storedRole || !storedData) {
        console.log('No role or data found, redirecting to login');
        router.replace('/');
        return;
      }

      const userData = JSON.parse(storedData);
      setUserData(userData);

      if (storedRole === 'admin') {
        console.log('Routing admin to manager screen');
        router.replace('/(admin)/manager');
      } else {
        console.log('Routing user to home');
        router.replace('/home');
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      router.replace('/');
    }
  };

  useEffect(() => {
    if (initialized) {
      checkAuth();
    }
  }, [initialized]);

  if (!initialized) {
    return null;
  }

  // Check if we're on the login screen by checking if we have a user
  const showHeader = userData !== null;

  return (
    <HeaderUserProvider>
      <View style={styles.container}>
        {showHeader && (
          <Header
            isVisible={menuOpen}
            onClose={() => setMenuOpen(false)}
            onOpen={() => setMenuOpen(true)}
          />
        )}
        <Slot />
      </View>
    </HeaderUserProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
});
