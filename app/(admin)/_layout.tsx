import { Tabs } from 'expo-router';
import { useState } from 'react';
import Header from '@/components/Header';

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Header
        isVisible={menuOpen}
        onOpen={() => setMenuOpen(true)}
        onClose={() => setMenuOpen(false)}
      />
      <Tabs screenOptions={{ headerShown: false }} />
    </>
  );
}
