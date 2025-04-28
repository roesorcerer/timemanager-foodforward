import { Slot, useRouter, useSegments } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { auth, onAuthStateChanged } from '../config/firebase';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import  HeaderUserProvider  from '@/context/HeaderUserContext';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const segments = useSegments();

  useEffect(() => {
    // Initialize the app
    const init = async () => {
      try {
        // Add any additional initialization logic here
        await new Promise(resolve => setTimeout(resolve, 500)); // Ensure minimum splash screen time
      } catch (e) {
        console.warn(e);
      } finally {
        setInitialized(true);
        await SplashScreen.hideAsync();
      }
    };

    init();
  }, []);

  useEffect(() => {
    if (!initialized) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const inAuthGroup = segments[0] === '(auth)';
      
      if (!user && !inAuthGroup) {
        // Redirect to the login page if not authenticated
        router.replace('/(auth)');
      } else if (user && inAuthGroup) {
        // Redirect away from the login page if authenticated
        router.push('/(tabs)/home');
      }
    });

    return unsubscribe;
  }, [segments, initialized]);

  if (!initialized) {
    return null;
  }

  return (
    <HeaderUserProvider>
      <View style={styles.container}>
        <Header 
          isVisible={menuOpen}
          onOpen={() => setMenuOpen(true)}
          onClose={() => setMenuOpen(false)}
        />
        <Slot />
      </View>
    </HeaderUserProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
