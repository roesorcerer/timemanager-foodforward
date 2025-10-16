import { Slot, useRouter, useSegments } from 'expo-router';
import { StyleSheet, View, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import * as SplashScreen from 'expo-splash-screen';
import Constants from 'expo-constants';
import { Colors } from '@/constants/Theme';
import { User } from '@/models/User';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryProvider } from '@/providers/QueryProvider';
import HeaderUserProvider from '@/context/HeaderUserContext';

// Import CSS for web (commented out to avoid build issues)
// if (Platform.OS === 'web') {
//   require('../web/admin-styles.css');
// }

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Check if we're running in Expo Go
const isExpoGo = __DEV__ && Constants.executionEnvironment === 'storeClient';

export default function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  // Load user data from AsyncStorage
  // Used by: Initial app load and authentication check
  const loadUserData = async () => {
    try {
      const [storedData, storedRole] = await Promise.all([
        AsyncStorage.getItem('user_data'),
        AsyncStorage.getItem('user_role')
      ]);
      
      if (storedData && storedRole) {
        const data = JSON.parse(storedData);
        setUserData(data);
        console.log('[RootLayout] Loaded user data:', data);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('[RootLayout] Error loading user data:', e);
      return false;
    }
  };

  useEffect(() => {
    // Initialize the app
    const init = async () => {
      try {
        await loadUserData();
        await new Promise(resolve => setTimeout(resolve, 500)); // Ensure minimum splash screen time
      } catch (e) {
        console.warn('[RootLayout] Error initializing app:', e);
      } finally {
        setInitialized(true);
        setLoading(false);
        await SplashScreen.hideAsync();
      }
    };

    init();
  }, []);

  // Check authentication and redirect appropriately
  // Called by: useEffect when initialized state changes
  const checkAuth = async () => {
    try {
      // Allow direct access to test-admin page
      if (segments[0] === 'test-admin') {
        console.log('[RootLayout] Allowing access to test-admin page');
        return;
      }

      const hasUserData = await loadUserData();
      
      if (!hasUserData) {
        console.log('[RootLayout] No user data found, redirecting to login');
        router.replace('/');
        return;
      }

      const storedRole = await AsyncStorage.getItem('user_role');
      if (!storedRole) {
        console.log('[RootLayout] No role found, redirecting to login');
        router.replace('/');
        return;
      }

      // Route based on user role
      if (storedRole === 'admin') {
        console.log('[RootLayout] Routing admin to manager screen');
        router.replace('/(admin)/manager');
      } else {
        console.log('[RootLayout] Routing user to home');
        router.replace('/(tabs)/home');
      }
    } catch (error) {
      console.error('[RootLayout] Error checking auth:', error);
      router.replace('/');
    }
  };

  useEffect(() => {
    if (initialized && !loading) {
      checkAuth();
    }
  }, [initialized, loading]);

  if (!initialized || loading) {
    return null;
  }

  // Determine if we should show the header
  const shouldShowHeader = () => {
    // Don't show header on auth screens
    if (segments[0] === '(auth)') return false;

    // Don't show header if no user data
    if (!userData) return false;
    return true;
  };

  return (
    <QueryProvider>
      <HeaderUserProvider>
        <View style={styles.container}>
          {shouldShowHeader() && (
            <Header
              isVisible={menuOpen}
              onClose={() => setMenuOpen(false)}
              onOpen={() => setMenuOpen(true)}
            />
          )}
          <Slot />
        </View>
      </HeaderUserProvider>
    </QueryProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
});
