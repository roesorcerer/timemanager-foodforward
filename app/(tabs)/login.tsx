// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { Text, TextInput, Button, View, StyleSheet } from 'react-native';
//import { checkIfUserExists } from '../firebase/firestore';  // Firebase database function
import { GlobalStyles } from '@/constants/theme';


const checkIfUserExists = (email: string): boolean => {
    return !!email;
}



const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Handle login process
  const handleLogin = async () => {
    try {
      const user = await checkIfUserExists(email);

      if (user) {
        // For now, we're just checking if user exists.
        // Add password validation when you're ready for authentication.
        console.log('User found:', user);
        // Proceed to the next screen (authentication flow will go here)
      } else {
        setError('No user found with that email.');
      }
    } catch (error) {
      console.error('Error during login:', error);
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Login</Text>
      
      <TextInput
        style={GlobalStyles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      
      <TextInput
        style={GlobalStyles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      {error && <Text style={styles.error}>{error}</Text>}
      
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    justifyContent: 'center',
    flex: 1,
  },
  heading: {
    fontSize: 24,
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 20,
    paddingLeft: 8,
  },
  error: {
    color: 'red',
    marginBottom: 10,
  },

});

export default LoginScreen;
