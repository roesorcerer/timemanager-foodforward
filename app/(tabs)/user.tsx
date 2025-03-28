import React from 'react';
import { Text, TextInput, Button, View, StyleSheet } from 'react-native';

export default function UserScreen() {
  
const TestColorText = () => {
    return (
      <View style={{padding: 20, margin: 10, backgroundColor: 'white'}}>
        <Text className="text-red-500">THIS SHOULD BE RED TEXT</Text>
        <Text style={{color: 'blue'}}>THIS SHOULD BE BLUE TEXT</Text>
      </View>
    );
  };
  
 
  return (
    
      <TestColorText />
   
 
  );
};