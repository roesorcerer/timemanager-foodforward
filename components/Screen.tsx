// components/Screen.tsx
import React, { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { GlobalStyles, Colors } from '../constants/theme';

type ScreenProps = {
  children: ReactNode;
  darkMode?: boolean; // Optional: Allow switching between light and dark themes
};

const Screen: React.FC<ScreenProps> = ({ children, darkMode = false }) => {
  return (
    <View style={[GlobalStyles.screen, { backgroundColor: darkMode ? Colors.dark.background : Colors.light.background }]}>
      {children}
    </View>
  );
};

export default Screen;
