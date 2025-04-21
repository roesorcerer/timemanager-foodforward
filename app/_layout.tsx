import { Slot } from 'expo-router';
import HeaderUserProvider from '@/context/HeaderUserContext';

export default function RootLayout() {
  return (
    <HeaderUserProvider>
      <Slot />
    </HeaderUserProvider>
  );
}
