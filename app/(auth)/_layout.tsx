import { Stack } from 'expo-router';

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
