// components/Screen.tsx
import React, { ReactNode } from 'react';
import { View, StyleSheet , StyleProp, ViewStyle } from 'react-native';


type ScreenProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const Screen: React.FC<ScreenProps> = ({ children }) => {
  return (
    <View className="flex-1 flex-col items-center justify-center bg-screenBg relative">
      {children}
    </View>
  );
};



export default Screen;
