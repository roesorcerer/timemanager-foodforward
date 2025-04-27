import { Slot } from 'expo-router';
import HeaderUserProvider from '../context/HeaderUserContext';
import { StyleSheet, View } from 'react-native';
import { useState } from 'react';
import Header from '@/components/Header';

export default function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <View style={styles.container}>
      <HeaderUserProvider>
        <Header
          isVisible={menuOpen}
          onOpen={() => setMenuOpen(true)}
          onClose={() => setMenuOpen(false)}
        />
        <Slot />
      </HeaderUserProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9'
  },
});
