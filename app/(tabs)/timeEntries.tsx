// app/(tabs)/home.tsx
import React from 'react';
import { View, Text } from 'react-native';
import TimeCardsScreen from '../../screens/employee/TimeCardsScreen';


const HomeTab = () => {
  return (
    <View style={{ flex: 1 }}>
  
      <TimeCardsScreen />
    </View>
  );
};

export default HomeTab;