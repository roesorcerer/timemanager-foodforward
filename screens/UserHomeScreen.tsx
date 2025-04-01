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
//import { JsonDatabase, AppData } from '../database/JsonDatabase';
import Button from '../components/Button' //passing in button component 
import { calculateLastShiftFromLogs, calculateTotalHoursFromLogs } from '../utils/calculateLastShift';


const UserHomeScreen = () => {
  const [userName, setUserName] = useState('Lisa');
  const [isClockingIn, setIsClockingIn] = useState(true);
  const [lastShiftDate, setLastShiftDate] = useState('Tuesday, March 5th, 5:00PM');
  const [weekRange, setWeekRange] = useState('Week of March 7th to March 14th');
  const [hoursWorked, setHoursWorked] = useState(8);
  const [totalHoursTarget, setTotalHoursTarget] = useState(10);
 // const [userProfile, setUserProfile] = useState<AppData['userProfile']>();


  /*const loadUserData = useCallback(async () => {
    const db = DatabaseService.getInstance("json").getDatabase();
    if (db instanceof JsonDatabase) {
      const data = await db.getAppData();
      setUserProfile(data.userProfile);
      if (data.clockLogs && data.clockLogs.length > 0) {
        // Calculate the last shift details
        const lastShiftDetails = calculateLastShiftFromLogs(data.clockLogs);
        setLastShiftDate(lastShiftDetails.shiftDate);
        // Calculate total hours worked for the week
        const totalHours = calculateTotalHoursFromLogs(data.clockLogs);
        setHoursWorked(totalHours);
      }
    }
  }, []);*/


  useEffect(() => {
    // Get user name from Firebase auth (synchronous)
    const currentUser = auth.currentUser;
    if (currentUser?.displayName) {
      const firstName = currentUser.displayName.split(' ')[0];
      setUserName(firstName);
    }
  
    (async () => {
      //await loadUserData();
    })();
  },[]);// [loadUserData]);

  
  const handleClockInOut = async () => {
    const now = new Date().toISOString();
    const db = DatabaseService.getInstance('json').getDatabase();
    if (db){
      if(isClockingIn) {
        //go to clock in screen 
        router.push('/(tabs)/clockin');
        //Clock in, new session
        //await db.addClockLog({ clockIn: now, clockOut: null})
      }
    }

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

  const handleManualTimeEntry = () => {
    router.push('/home');
  };

  // Calculate progress percentage for the progress bar
  const progressPercentage = Math.min((totalHoursTarget / totalHoursTarget) * 100, 100);
  const currentDateTime = new Date().toLocaleString();

  const handleProfilePress = () => {
    // TODO: Navigate to profile screen
    console.log("Profile pressed");
  };

  useFocusEffect(
    useCallback(() => {
     // loadUserData();
    }, [])
  );

  
  return (
      
        <View className='flex-1 bg-[#eef3f9] items-center p-4'>
          <Text className='titleUserHome'>Welcome to FoodForward Time Manager⌚</Text>
          
          {/**Clock In Button that takes the user into the ClockIn page */}
            <View className='flex-row mt-6 space-x-12 pt-24 right-20'>
              <Button 
              onPress={handleClockInOut}
              title={'Clock In' }
              color={'#537692'}
              //accessibilityLabel='Clock in to the Time Management System' need to add this as a prop
              ></Button>

            <Button
            onPress={handleViewReport}
            title='View Report'
            color={'#925356'}
            ></Button>

          </View>

          {/**Container for shifts */}
          <View className='bg-[#f9f4ee] rounded-lg px-6 py-8 mt-8 w-[90%] shadow-xl ring-gray-900/5'>
          <Text className='bodyText'>Last Shift Worked</Text>
          <Text className=''>Today is {new Date().toLocaleDateString()}</Text>{/**Todays date? */}          
          <Text className='bodyText'>Week: {weekRange}</Text>         
         
          <View className='h-2 bg-gray-300 rounded-full mb-2 overflow-hidden'>
            <View             
            style={{ width: `${progressPercentage}%` }}
            className="h-full bg-[#1d3f58]" />
          </View>
          
          <Text style={styles.hoursText}>{hoursWorked.toFixed(2)}/{totalHoursTarget} Total Hours Worked</Text>
        </View>

        {/*Bottom card buttons*/ }
        <View className="flex-row space-x-4 mt-4">
          <View className="flex-1 bg-[#f9f9ee] rounded-lg px-6 py-8 ring shadow-xl ring-gray-900/5">
                <FontAwesome5
                name="clock"
                size={24}
                color="#6c5ce7"
                className="absolute top-2 left-2"
              />
            <Text className="bodyText">Log Time</Text>
            <Text className='px-5 py-5'>Clock In Or Out</Text>
            <Button title="Log Time" onPress={handleClockInOut} />
        </View>

        <View className="flex-1 bg-[#f9f9ee] rounded-lg px-6 py-8 ring shadow-xl ring-gray-900/5">
              <FontAwesome5
              name="calendar-alt"
              size={24}
              color="#6c5ce7"
              className="absolute top-2 left-2"
            />
          <Text className="bodyText">Select Entry</Text>
            <Text className='px-5 py-3'>Manual Entry of time</Text>
              <Button title="Log Time" onPress={handleManualTimeEntry} />
                </View>
        </View>
      </View>
 );
 };
   
        /* App Title 
        <View>
          <FontAwesome5 name="home" size={20} color={Colors.light.buttonPrimary} style={styles.homeIcon} />
          <Text style={styles.appTitle}>FoodForward</Text>
        
        <Text style={styles.appSubtitle}>TimeManager</Text>
       
      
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

        
        <View style={styles.shiftContainer}>
          <Text style={styles.shiftTitle}>Last Shift Worked</Text>
          <Text style={styles.shiftDate}>Today is {lastShiftDate}</Text>
          
          <Text style={styles.weekRange}>{weekRange}</Text>
          
         
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
          </View>
          
          <Text style={styles.hoursText}>{hoursWorked}/{totalHoursTarget} Total Hours Worked</Text>
        </View>

        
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
        */
   
  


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