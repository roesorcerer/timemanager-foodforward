import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, Fonts } from '../constants/Theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  width?: number | string;   // we’ll use this to override width
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ 
  title, 
  onPress, 
  color = Colors.light.buttonPrimary, 
  style, 
  textStyle, 
  width 
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: color },
        style,
      ]}
    >
      <Text style={[styles.text, textStyle]}>{title}</Text>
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
    // Remove or comment out the default width here:
    // width: '80%',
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
