import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function AuthLayout() {
  return (
    <Stack 
      screenOptions={{ 
        headerShown: false,
        contentStyle: {
          flex: 1,
          backgroundColor: '#eef3f9'
        },
        animation: 'fade',
        animationDuration: 250,
        gestureEnabled: false,
        fullScreenGestureEnabled: false,
        presentation: 'fullScreenModal'
      }} 
    />
  );
}
