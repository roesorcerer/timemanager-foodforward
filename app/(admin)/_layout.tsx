import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Colors } from '../../constants/Theme';

export default function AppLayout() {
  return (
    <Stack 
      screenOptions={{ 
        headerShown: false,
        contentStyle: {
          flex: 1,
          backgroundColor: Colors.light.background
        }
      }} 
    />
  );
}
