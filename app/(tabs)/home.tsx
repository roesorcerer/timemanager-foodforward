// app/(tabs)/home.tsx
import React from 'react';
import { View, Text } from 'react-native';
import UserHomeScreen from '../../screens/UserHomeScreen';
import ClockInScreen from '../../screens/ClockInScreen';

const HomeTab = () => {
  return (
    <View style={{ flex: 1 }}>
  
      <UserHomeScreen />
    </View>
  );
};

export default HomeTab;