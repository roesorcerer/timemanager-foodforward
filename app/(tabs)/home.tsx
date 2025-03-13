
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { cardStyles } from '../../constants/Colors';

interface HomeScreenProps {
  image?: string;
  text?: string;
}



const defaultText = {
  text: 'Efficient Management',
};

const HomeScreen: React.FC = () => {
    return (
      <SafeAreaView style={styles.safeArea}>
        {/* Top Navigation Row */}
        <View style={styles.navBar}>
          {/* Placeholder home icon (replace with an actual icon if desired) */}
          <View style={styles.homeIcon} />
          <Text style={styles.navTitle}>Welcome</Text>
        </View>
  
        {/* Main container (dark background) */}
        <View style={styles.container}>
          {/* White card */}
          <View style={styles.card}>
            {/* Heading */}
            <Text style={styles.heading}>Efficient Management</Text>
  
            {/* Donut Chart Image */}
            <Image
        source={{ uri: 'https://assets.api.uizard.io/api/cdn/stream/279e2564-bc44-4224-a188-bbca5d8614e2.png' }}
        style={styles.chartImage}
        resizeMode="cover"
      />
  
            {/* Subheading */}
            <Text style={styles.cardTitle}>Task Manager</Text>
  
            {/* Description Text */}
            <Text style={styles.cardDescription}>
              Simplify task management for employees and volunteers at FoodForward. 
              Stay organized and productive with FoodForward Task Manager.
            </Text>
  
            {/* Primary Button */}
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.buttonText}>Start Now</Text>
            </TouchableOpacity>
  
            {/* Secondary Button */}
            <TouchableOpacity style={styles.secondaryButton}>
              <Text style={styles.buttonText}>Sign In</Text>
            </TouchableOpacity>
            {/* Needs another button for manager login */}
          </View>
        </View>
      </SafeAreaView>
    );
  };
  
  export default HomeScreen;
  
  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: '#141414', // Dark background for the whole screen
    },
    navBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 16,
      marginBottom: 8,
    },
    homeIcon: {
      width: 24,
      height: 24,
      backgroundColor: '#FFFFFF', // Just a placeholder color
      borderRadius: 4,
      marginRight: 8,
    },
    navTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    container: {
      flex: 1,
      backgroundColor: '#141414',
      paddingHorizontal: 16,
      alignItems:"center",
    },
    card: {
        justifyContent:"center",
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      padding: 16,
      marginTop: 16,
      width: '80%',
      height: '90%',
    },
    heading: {
      fontSize: 18,
      fontWeight: '600',
      color: '#141414',
      marginBottom: 8,
    },
    chartImage: {
      width: 120,
      height: 120,
      alignSelf: 'center',
      marginBottom: 16,
      // resizeMode is "cover" by default for Image, you can explicitly set if needed
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: '#141414',
      marginBottom: 8,
    },
    cardDescription: {
      fontSize: 14,
      color: '#141414',
      marginBottom: 16,
      lineHeight: 20,
    },
    primaryButton: {
      backgroundColor: '#000000',
      borderRadius: 8,
      paddingVertical: 12,
      marginBottom: 8,
    },
    secondaryButton: {
      backgroundColor: '#000000',
      borderRadius: 8,
      paddingVertical: 12,
      marginBottom: 8,
    },
    buttonText: {
      color: '#FFFFFF',
      textAlign: 'center',
      fontWeight: '600',
      fontSize: 16,
    },
  });