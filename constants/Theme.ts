import { StyleSheet } from 'react-native';

/**
 * Below are the colors and styles based on the UI prototype.
 */

// Updated Colors based on your design
export const Colors = {
  light: {
    text: '#001b2e', // Dark text
    secondaryText: '#002037', // Lighter secondary text
    background: '#eef3f9', // Light blue background
    buttonPrimary: '#537692', // Primary button color
    buttonSecondary: 'rgba(146,83,86,0.58)', // Secondary button
    buttonText: '#f9f4ee', // Button text color
    cardBackground: '#a9a9a9', // Grey background for cards
    tint: '#0a7ea4', // Accent color
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
  },
  dark: {
    text: '#ECEDEE', // Light text
    secondaryText: '#9BA1A6', // Lighter secondary text
    background: '#151718', // Dark background
    buttonPrimary: '#537692', // Primary button color
    buttonSecondary: 'rgba(146,83,86,0.58)', // Secondary button
    buttonText: '#f9f4ee', // Button text color
    cardBackground: '#333333', // Darker grey background for cards
    tint: '#fff',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#fff',
  },
};

// Updated Fonts
export const Fonts = {
  primary: 'Source Sans Pro', // Make sure this font is linked in your project
  sizeLarge: 40,
  sizeMedium: 20,
  sizeSmall: 18,
  weightBold: 700 as const,
  weightMedium: 500 as const,
  weightRegular: 400 as const,
  
};

// Reusable Card Styles
export const CardStyles = StyleSheet.create({
  card: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 343,
    height: 331,
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 12,
    padding: 16, // Optional inner spacing
  },
});

// Reusable Global Styles
export const GlobalStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    top: -10,
    left: -30,
    width: 405,
    height: 400,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  headingText: {
    color: Colors.light.text,
    fontSize: Fonts.sizeLarge,
    fontFamily: Fonts.primary,
    fontWeight: Fonts.weightBold,
    lineHeight: 48,
    textAlign: 'center',
  },
  bodyText: {
    color: Colors.light.secondaryText,
    fontSize: Fonts.sizeMedium,
    fontFamily: Fonts.primary,
    fontWeight: Fonts.weightMedium,
    lineHeight: 24,
    textAlign: 'center',
  },
  buttonPrimary: {
    width: 203,
    height: 48,
    paddingHorizontal: 8,
    borderRadius: 25,
    backgroundColor: Colors.light.buttonPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonSecondary: {
    width: 203,
    height: 48,
    paddingHorizontal: 8,
    borderRadius: 25,
    backgroundColor: Colors.light.buttonSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.light.buttonText,
    fontSize: Fonts.sizeSmall,
    fontFamily: Fonts.primary,
    fontWeight: Fonts.weightMedium,
    letterSpacing: 0.3,
    lineHeight: 22,
  },
  input: {
    width: '80%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginVertical: 10,
    backgroundColor: '#fff', // Ensure readability on light backgrounds
  },
});
