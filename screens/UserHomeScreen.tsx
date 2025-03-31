// screens/UserHomeScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';
import Screen from '../components/Screen';
import Header from '@/components/Header';
import DatabaseService from '../database/databaseService';
import { JsonDatabase, AppData } from '../database/JsonDatabase';

const UserHomeScreen = () => {
  const [userName, setUserName] = useState('Lisa');
  const [isClockingIn, setIsClockingIn] = useState(true);
  const [lastShiftDate, setLastShiftDate] = useState('Tuesday, March 5th, 5:00PM');
  const [weekRange, setWeekRange] = useState('Week of March 7th to March 14th');
  const [hoursWorked, setHoursWorked] = useState(8);
  const [totalHoursTarget, setTotalHoursTarget] = useState(10);
  const [userProfile, setUserProfile] = useState<AppData['userProfile']>();


  const loadUserProfile = useCallback(async () => {
    const db = DatabaseService.getInstance("json").getDatabase();
    if (db instanceof JsonDatabase) {
      const profile = await db.getUserProfile();
      setUserProfile(profile);
    }
  }, []);


  useEffect(() => {
    // Get user name from Firebase auth (synchronous)
    const currentUser = auth.currentUser;
    if (currentUser?.displayName) {
      const firstName = currentUser.displayName.split(' ')[0];
      setUserName(firstName);
    }
  
    // Asynchronously load the user profile from the JSON database
    (async () => {
      const db = DatabaseService.getInstance("json").getDatabase();
      if (db instanceof JsonDatabase) {
        const profile = await db.getUserProfile();
        setUserProfile(profile);
      }
    })();
  },
   []);

  
  const handleClockInOut = async () => {
    const now = new Date().toISOString();
    const db = DatabaseService.getInstance('json').getDatabase();
    if (db instanceof JsonDatabase){
      if(isClockingIn) {
        //Clock in, new session
        await db.addClockLog({ clockIn: now, clockOut: null})
      }
    }
    setIsClockingIn(!isClockingIn);
    console.log(`User ${isClockingIn ? 'clocked in' : 'clocked out'} at ${new Date()}`);
  };

  // Placeholder navigation functions - update with your app structure
  const handleViewReport = () => {
    router.push('/(tabs)/home');
  };

  const handleLogTime = () => {
    router.push('/home');
  };

  const handleSelectEntry = () => {
    router.push('/home');
  };

  // Calculate progress percentage for the progress bar
  const progressPercentage = Math.min((hoursWorked / totalHoursTarget) * 100, 100);


  const handleProfilePress = () => {
    // TODO: Navigate to profile screen
    console.log("Profile pressed");
  };

  useFocusEffect(
    useCallback(() => {
      loadUserProfile();
    }, [loadUserProfile])
  );


  return (
    <Screen>


      {/* Main Card */}
   
        {/* App Title */}
        <View>
          <FontAwesome5 name="home" size={20} color={Colors.light.buttonPrimary} style={styles.homeIcon} />
          <Text style={styles.appTitle}>FoodForward</Text>
        
        <Text style={styles.appSubtitle}>TimeManager</Text>
        </View>
        {/* Main Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.clockButton}
            onPress={handleClockInOut}
          >
            <Text style={styles.buttonText}>
              {isClockingIn ? 'Clock In' : 'Clock Out'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.reportButton}
            onPress={handleViewReport}
          >
            <Text style={styles.buttonText}>View Report</Text>
          </TouchableOpacity>
        </View>

        {/* Last Shift Info */}
        <View style={styles.shiftContainer}>
          <Text style={styles.shiftTitle}>Last Shift Worked</Text>
          <Text style={styles.shiftDate}>Today is {lastShiftDate}</Text>
          
          <Text style={styles.weekRange}>{weekRange}</Text>
          
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
          </View>
          
          <Text style={styles.hoursText}>{hoursWorked}/{totalHoursTarget} Total Hours Worked</Text>
        </View>

        {/* Bottom Action Buttons */}
        <View style={styles.bottomButtons}>
          <TouchableOpacity 
            style={styles.bottomButton}
            onPress={handleLogTime}
          >
            <View style={styles.iconCircle}>
              <FontAwesome5 name="clock" size={20} color="#FFF" />
            </View>
            <Text style={styles.bottomButtonTitle}>Log Time</Text>
            <Text style={styles.bottomButtonSubtitle}>Clock In or Out</Text>
            <TouchableOpacity style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Clock Now</Text>
            </TouchableOpacity>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.bottomButton}
            onPress={handleSelectEntry}
          >
            <View style={styles.iconCircle}>
              <FontAwesome5 name="calendar-alt" size={20} color="#FFF" />
            </View>
            <Text style={styles.bottomButtonTitle}>Select Entry</Text>
            <Text style={styles.bottomButtonSubtitle}>Manually Enter</Text>
            <TouchableOpacity style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Open Time Picker</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      
    </Screen>
  );
};

const styles = StyleSheet.create({

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#333', // Dark header as shown in your design
  },
  menuButton: {
    padding: 8,
  },
  menuText: {
    color: '#fff',
    fontWeight: Fonts.weightMedium,
    fontFamily: Fonts.primary,
  },
  greeting: {
    color: '#fff',
    fontSize: 16,
    fontWeight: Fonts.weightMedium,
    fontFamily: Fonts.primary,
  },
  profileButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 20,
    borderRadius: 12,
    padding: 20,
    // Add shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  appTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  homeIcon: {
    marginRight: 8,
  },
  appTitle: {
    fontSize: Fonts.sizeMedium,
    fontWeight: Fonts.weightBold,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },
  appSubtitle: {
    fontSize: 16,
    color: Colors.light.secondaryText,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: Fonts.primary,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  clockButton: {
    backgroundColor: Colors.light.buttonPrimary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  reportButton: {
    backgroundColor: '#6c757d', // Grey as shown in your design
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.light.buttonText,
    fontWeight: Fonts.weightMedium,
    fontFamily: Fonts.primary,
  },
  shiftContainer: {
    marginBottom: 20,
  },
  shiftTitle: {
    fontSize: 16,
    fontWeight: Fonts.weightBold,
    marginBottom: 4,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },
  shiftDate: {
    fontSize: 14,
    color: Colors.light.secondaryText,
    marginBottom: 10,
    fontFamily: Fonts.primary,
  },
  weekRange: {
    fontSize: 14,
    color: Colors.light.secondaryText,
    marginBottom: 6,
    fontFamily: Fonts.primary,
  },
  progressContainer: {
    height: 10,
    backgroundColor: '#e9ecef', // Light grey progress background
    borderRadius: 5,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#ffc107', // Yellow progress bar as in your design
  },
  hoursText: {
    fontSize: 14,
    color: Colors.light.secondaryText,
    fontFamily: Fonts.primary,
  },
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bottomButton: {
    backgroundColor: Colors.light.background, // Light background for button cards
    padding: 12,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6c5ce7', // Purple circle for icons
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  bottomButtonTitle: {
    fontSize: 16,
    fontWeight: Fonts.weightBold,
    marginBottom: 4,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },
  bottomButtonSubtitle: {
    fontSize: 12,
    color: Colors.light.secondaryText,
    marginBottom: 8,
    fontFamily: Fonts.primary,
  },
  smallButton: {
    backgroundColor: '#e9ecef', // Light grey for small buttons
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  smallButtonText: {
    fontSize: 10,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
  },
});

export default UserHomeScreen;