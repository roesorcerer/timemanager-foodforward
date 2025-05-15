import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../../constants/Theme';
import Header from '@/components/Header';
import { useState } from 'react';

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <View style={styles.container}>
      <Header
        isVisible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpen={() => setMenuOpen(true)}
      />
      <View style={styles.content}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none'
          }}
        >
          <Stack.Screen name="manager" />
          <Stack.Screen name="pendingShifts" />
        </Stack>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    flex: 1,
   marginTop: 16, // Adjust this value based on your header height
  }
});
