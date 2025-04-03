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





  useEffect(() => {
    // Get user name from Firebase auth (synchronous)
    const currentUser = auth.currentUser;
    if (currentUser?.displayName) {
      const firstName = currentUser.displayName.split(' ')[0];
      setUserName(firstName);
    }
  
    const fetchShiftData = async () => {
      try {
        const userId = 1;
        const res = await fetch(`http://localhost:3000/time/entries/user/${userId}`);
        const data = await res.json();
    
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay() + 1); 
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);
    
        
        const weeklyLogs = data.entries.filter((entry: any) => {
          if (!entry.clockOut) return false;
          const shiftEnd = new Date(entry.clockOut);
          return (
            entry.userId === userId &&
            shiftEnd >= startOfWeek &&
            shiftEnd < endOfWeek
          );
        });
    
        
        const totalSeconds = weeklyLogs.reduce((sum: number, log: any) => sum + log.duration, 0);
        setHoursWorked(totalSeconds / 3600);
    
       
        if (weeklyLogs.length > 0) {
          const lastShift = weeklyLogs.reduce((latest: any, current: any) =>
            new Date(current.clockOut) > new Date(latest.clockOut) ? current : latest
          );
    
          const dateStr = new Date(lastShift.clockOut).toLocaleString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
    
          setLastShiftDate(dateStr);
        } else {
          setLastShiftDate('No recent shifts');
        }
      } catch (error) {
        console.error('Failed to fetch shift data:', error);
      }
    };
    fetchShiftData();
  }, []);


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
    router.push('/(tabs)/clockin');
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
          <Text className='text-2xl font-semibold text-gray-800 text-center mb-2'>Welcome to FoodForward Time Manager 👋</Text>
          
          {/**Clock In Button that takes the user into the ClockIn page */}
            <View className='flex flex-row justify-center space-x-4 my-4'>
              <Button 
              onPress={handleLogTime}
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
          <Text className='text-center text-gray-600 text-base mb-1'>Last Shift: {lastShiftDate}</Text>
          <Text className="text-center text-gray-700 font-medium mb-2">Today is {new Date().toLocaleDateString()}</Text>{/**Todays date? */}          
          <Text className='text-center text-gray-600 text-base mb-1'>Week: {weekRange}</Text>         
         
          <View className='h-2 bg-gray-300 rounded-full mb-2 overflow-hidden'>
            <View             
            style={{ width: `${progressPercentage}%` }}
            className="h-full bg-[#1d3f58]" />
          </View>
          
          <Text className='text-center text-sm text-gray-500'> {hoursWorked.toFixed(2)}/{totalHoursTarget} Total Hours Worked</Text>
        </View>

        {/*Bottom card buttons*/ }
        <View className="flex-row space-x-4 mt-4">
          <View className="flex-1 bg-[#f9f9ee] rounded-lg px-6 py-10 min-w-[220px] shadow-xl ring ring-gray-900/5">
                <FontAwesome5
                name="clock"
                size={24}
                color="#6c5ce7"
                className="absolute top-2 left-2"
              />
            <Text className="text-center font-extrabold mb-1">Log Time</Text>
            <Text className='text-center font-medium mb-1 py-3'>Clock In Or Out</Text>
            <View className="items-center">
            <Button title="Log Time" onPress={handleLogTime} />
            </View>
        </View>

        <View className="flex-1 bg-[#f9f9ee] rounded-lg px-6 py-10 min-w-[220px] shadow-xl ring ring-gray-900/5">
              <FontAwesome5
              name="calendar-alt"
              size={24}
              color="#6c5ce7"
              className="absolute top-2 left-2"
            />
          <Text className="text-center font-extrabold mb-1">Select Entry</Text>
            <Text className='text-center font-medium mb-1 py-3'>Manual Entry of time</Text>
            <View className="items-center">
              <Button title="Log Time" onPress={handleManualTimeEntry} className='items-center'/>
                </View>
                </View>
                
        </View>
      </View>
 );
 };
   


export default UserHomeScreen;