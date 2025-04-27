import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

export default function AppLayout() {
  return (
    <Stack 
      screenOptions={{ 
        headerShown: false,
        contentStyle: {
          flex: 1,
          backgroundColor: '#eef3f9'
        }
      }} 
    />
  );
}
