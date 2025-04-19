import { Slot } from 'expo-router';
import HeaderUserProvider from '@/context/HeaderUserContext';

export default function RootLayout() {
  return (
    <HeaderUserProvider>
      <Slot /> {/* children pick their layout (tabs or auth) */}
    </HeaderUserProvider>
  );
}
