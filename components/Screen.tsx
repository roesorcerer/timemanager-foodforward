// components/Screen.tsx
import React, { ReactNode } from 'react';
import { View, StyleSheet , StyleProp, ViewStyle } from 'react-native';
import { GlobalStyles, Colors } from '../constants/Theme';

type ScreenProps = {
  children: ReactNode;
  darkMode?: boolean; // Optional: Allow switching between light and dark themes
  style?: StyleProp<ViewStyle>;
};

const Screen: React.FC<ScreenProps> = ({ children, darkMode = false, style }) => {
  return (
    <View style={[GlobalStyles.screen, { backgroundColor: darkMode ? Colors.dark.background : Colors.light.background },
      style
    ]}>
      {children}
    </View>
  );
};



export default Screen;
