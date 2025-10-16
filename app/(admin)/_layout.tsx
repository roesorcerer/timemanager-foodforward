import { Stack } from 'expo-router';
import { StyleSheet, View, Platform, ViewStyle } from 'react-native';
import { Colors } from '../../constants/Theme';
import Header from '@/components/Header';
import { useState } from 'react';

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  // For web, we handle layout differently since each screen manages its own web layout
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webContainer}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'none'
          }}
        >
          <Stack.Screen name="manager" />
          <Stack.Screen name="pending" />
          <Stack.Screen name="tasks" />
          <Stack.Screen name="listemployee" />
          <Stack.Screen name="pendingShifts" />
        </Stack>
      </View>
    );
  }

  // Mobile layout with header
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
          <Stack.Screen name="pending" />
          <Stack.Screen name="tasks" />
          <Stack.Screen name="listemployee" />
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
  } as ViewStyle,
  webContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    ...(Platform.OS === 'web' && {
      minHeight: '100vh' as any,
    })
  } as ViewStyle,
  content: {
    flex: 1,
    marginTop: 16, // Adjust this value based on your header height
  } as ViewStyle
});
