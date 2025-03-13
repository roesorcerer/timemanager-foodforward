// components/InputField.tsx
import React from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { GlobalStyles  } from '../constants/theme';

interface InputFieldProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
}

const InputField: React.FC<InputFieldProps> = ({ placeholder, value, onChangeText }) => {
  return (
    <TextInput
      style={GlobalStyles .input}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
    />
  );
};


export default InputField;