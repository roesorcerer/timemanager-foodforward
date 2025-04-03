// screens/ClockInScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, 
         Image, SafeAreaView, Pressable} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Fonts } from '../constants/Theme';
import Screen from '../components/Screen';
import Button from '../components/Button';
import ManualEntryModal from '@/screens/ManualEntryModal';
import { TimeEntry } from '@/constants/types/TimeEntry';
import { uuid } from 'expo-modules-core';



const ClockInScreen = () => {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [timer, setTimer] = useState(0); // Time in seconds
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [clockInTime, setClockInTime] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string>('');



  // Format time as HH:MM:SS
  const formatTime = (timeInSeconds: number) => {
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = timeInSeconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Format date for clock-in timestamp
  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Handle clock in/out
  const handleClockAction = async () => {
    if (!isClockedIn) {
      // Clock In
      setIsClockedIn(true);
      const now = new Date();
      setClockInTime(formatDate(now));

      fetch('http://localhost:3000/time/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 1, 
          type: 'clock-in',
          timestamp: now.toISOString(),
        }),
      }).then(res => res.json()).then(console.log).catch(console.error);

      // Start timer
      const id = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
      setIntervalId(id);

      const newEntry: TimeEntry = {
        id: uuid.v4() as string,
        employeeId: 'employee123',
        clockIn: clockInTime,
        isClockedIn: true,
      }
      //const db_entry = await addTimeEntry(newEntry);
      //setCurrentEntryId(db_entry.id)

    } else {
      // Clock Out
      setIsClockedIn(false);
      const now = new Date();
      // Stop timer
      if (intervalId) {
        clearInterval(intervalId);
        setIntervalId(null);
      }
      
      // Here you would save the clock-out data to your database
      console.log(`Clocked out. Worked for ${formatTime(timer)}`);
      
      const duration = timer; // seconds

      /**
       * fetch('http://localhost:3000/time/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 1, // Replace with actual user ID
          type: 'clock-out',
          timestamp: now.toISOString(),
          duration: duration,
        }),
      }).then(res => res.json()).then(console.log).catch(console.error);


       */
      
      // Reset timer after saving data
      setTimeout(() => {
        setTimer(0);
      }, 2000);
    }
  };

  // Clean up interval on component unmount
  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);

  //const handleManualEntry = () => {
    // Navigate to welcome screen for now 
 //   router.push('/');
 // };


  const handleBack = () => {
    // Navigate back to home screen 
    router.push('/home');
  };


  const handleSaveManualEntry = () => {

  };

  const handleManualEntry = () => {
    setIsModalVisible(true);
  };


  return (
    
    <Screen >
        <Text className='text-4xl font-bold text-center text-titlePrimary pt-6 absolute top-0  -translate-x-1/2n'>✍️Log Your Hours Worked</Text>        


        {/* Clock Section */}
        <View className="px-6 pt-10 items-center">
          <Text className='text-2xl font-semibold mb-6 text-gray-800 bg-[#f9f9e0] py-2.5 px-5 rounded-lg w-full text-center'>
            {isClockedIn ? 'You are Clocked In' : 'Clock in to Start Shift'}
          </Text>
          
          <View className='px-6 pt-10 items-center'>
            <Text className='text-2xl font-semibold mb-6 text-gray-800 bg-[#e0f9e7] py-2.5 px-5 rounded-lg w-full text-center'>Time Worked Today:</Text>
            <Text className='text-xl font-bold text-gray-800 py-3'>{formatTime(timer)}</Text>
          </View>

          {/**Button for clock in and out with styles */}
          <Pressable
              className={isClockedIn
                ? 'w-[200px] h-[200px] rounded-full items-center justify-center bg-red-200 shadow-lg'
                : 'w-[200px] h-[200px] rounded-full items-center justify-center bg-blue-600 shadow-lg'}
              onPress={handleClockAction}
            >
              <Text className="text-white text-xl font-bold">
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </Text>
            </Pressable>
          
          {isClockedIn && (
            <Text className='text-sm text-gray-600 mt-4'>
              Clock in at: {clockInTime.toString()}
            </Text>
          )}
          
          <Pressable
          className="bg-[#4b5563] py-3.5 px-6 rounded-2xl mt-6 w-[80%] items-center shadow-md"
          onPress={handleManualEntry}
        >
          <Text className="text-white text-base font-semibold">Manual Time Entry</Text>
        </Pressable>

          {/* Manual Entry Modal */}
          <ManualEntryModal
            visible={isModalVisible}
            onClose={() => setIsModalVisible(false)}
            onSave={handleSaveManualEntry}
          />
         
        </View>

        {/* Back Button */}
        <TouchableOpacity
        className="absolute bottom-6 left-6 w-12 h-12 rounded-full bg-gray-500 items-center justify-center"
        onPress={handleBack}
      >
        <FontAwesome5 name="arrow-left" size={20} color="#FFF" />
      </TouchableOpacity>
    </Screen>
  );
};



export default ClockInScreen;