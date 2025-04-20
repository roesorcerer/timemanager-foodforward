import React from 'react';
import { View, Text } from 'react-native';
import LoginScreen from '../../../screens/LoginScreen';

const WelcomeScreen = () => {
  return (
    <View style={{ flex: 1 }}>
      <LoginScreen />
    </View>
  );
};

export default WelcomeScreen;
