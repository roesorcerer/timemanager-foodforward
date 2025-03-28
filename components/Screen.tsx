// components/Screen.tsx
import React, { ReactNode } from 'react';
import { View, StyleSheet , StyleProp, ViewStyle } from 'react-native';


type ScreenProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const Screen: React.FC<ScreenProps> = ({ children }) => {
  return (
    <View className="screen">
      {children}
    </View>
  );
};



export default Screen;
