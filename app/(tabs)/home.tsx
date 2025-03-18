
import React, { useState, useEffect }  from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,ScrollView,
} from 'react-native';
import { auth } from '@/config/firebase'; 
import { onAuthStateChanged } from 'firebase/auth';
import { cardStyles } from '../../constants/Colors';

import { Colors, GlobalStyles } from '@/constants/Theme';

interface HomeScreenProps {
  image?: string;
  text?: string;
}



const HomeScreen: React.FC = () => {

  //State for user information
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  //This needs to be changed to database information based on user, temp for now
  const lastShiftDate = 'Tuesday March 5th, 5:00PM';
  const totalHoursWorked = 10.5;
  const currentMonth = 'January 2023';
  const shiftsWork = [6, 7, 15];
  const calanderDays = Array.from({ length: 31 }, (_, i ) => i + 1).filter(day => day <= 29);


  //State Change events 
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const displayName = user?.displayName
  ? user.displayName.split(' ')[0]// Only the first name
  : "Employee";

  //Profile image from placeholder 
  const profilePicture = user?.photoURL
  ? { uri: user.photoURL }
  : require('../assets/images/dafault-profile.jpeg');//profile pic

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text>Loading.....</Text>
        </View>
      </SafeAreaView>
    );
  }
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
        </ScrollView>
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
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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