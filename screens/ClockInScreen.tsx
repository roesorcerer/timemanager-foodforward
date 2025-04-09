
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, 
         Image, SafeAreaView, Pressable} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Fonts } from '../constants/Theme';
import Screen from '../components/Screen';
import Button from '../components/Button';
import ManualEntryModal from '@/screens/ManualEntryModal';
import { TimeEntry } from '../models/TimeEntry';


const ClockInScreen = () => {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [timer, setTimer] = useState(0);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [clockInTime, setClockInTime] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);





  const formatTime = (timeInSeconds: number) => {
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = timeInSeconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

 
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


  const handleClockAction = () => {
    const now = new Date();
    if (!isClockedIn) {
    
      setIsClockedIn(true);
      const now = new Date();
      setClockInTime(formatDate(now));

      fetch('http://110.140.7.138:3000/time/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 1, 
          type: 'clock-in',
          timestamp: now.toISOString(),
        }),
      }).then(res => res.json()).then(console.log).catch(console.error);

 
      const id = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
      setIntervalId(id);
    } else {
   
      setIsClockedIn(false);
   
      if (intervalId) {
        clearInterval(intervalId);
        setIntervalId(null);
      }
      
      
      console.log(`Clocked out. Worked for ${formatTime(timer)}`);
      
      const duration = timer;

      fetch('http://10.140.7.138:3000/time/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 1, 
          type: 'clock-out',
          timestamp: now.toISOString(),
          duration: duration,
        }),
      }).then(res => res.json()).then(console.log).catch(console.error);


      
      setTimeout(() => {
        setTimer(0);
      }, 2000);
    }
  };


  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);



  const handleBack = () => {

    router.push('/home');
  };


  const handleSaveTimeEntry = (entry: TimeEntry) => {
 
    fetch('http://10.41.25.237:3000/time/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: entry.userId,
        type: 'manual-entry',
        timestamp: entry.clockIn.toISOString(),
        clockIn: entry.clockIn.toISOString(),
        clockOut: entry.clockOut.toISOString(),
        duration: entry.duration,
        taskId: entry.taskId,
        description: entry.description
      }),
    })
    .then(res => res.json())
    .then(data => {
      console.log('Entry saved:', data);
  
    })
    .catch(error => console.error('Save failed:', error));
  };

  const handleManualEntry = () => {
    setIsModalVisible(true);
  };


  return (   
    <>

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

    </>

    

    
  );
};



export default ClockInScreen;