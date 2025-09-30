// app/(tabs)/home.tsx
import React from 'react';
import { View, Text } from 'react-native';
import UserHomeScreen from '../../screens/employee/UserHomeScreen';


const HomeTab = () => {
  return (
    <View style={{ flex: 1 }}>
  
      <UserHomeScreen />
    </View>
  );
};

export default HomeTab;