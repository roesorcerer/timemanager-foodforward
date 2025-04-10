// components/MapButton.tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, Fonts } from '../constants/Theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  width?: number | string;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ title, onPress, color = Colors.light.buttonPrimary, style, textStyle, className }) => {
  return (
    <TouchableOpacity style={[styles.button, { backgroundColor: color }, style ]} onPress={onPress}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 48,
    paddingHorizontal: 8,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    width: '40%',
  },
  text: {
    color: '#f9f4ee',
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 0.3,
    lineHeight: 22,
  },
});

export default Button;