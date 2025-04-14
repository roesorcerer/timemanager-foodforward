// screens/UserHomeScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { Colors } from '../constants/Theme';
import Screen from '../components/Screen';
import Button from '../components/Button';
import ManualEntryModal from '@/screens/ManualEntryModal';
import { TimeEntry } from '../services/TimeEntry';
import { ScrollView } from 'react-native';
import ClockOutModal from './ClockOutModal';

const UserHomeScreen = () => {
  const [userName, setUserName] = useState('');
  const [lastShiftDate, setLastShiftDate] = useState('No recent shifts');
  const [weekRange, setWeekRange] = useState('');
  const [hoursWorked, setHoursWorked] = useState(0);
  const [totalHoursTarget, setTotalHoursTarget] = useState(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isClockOutModalVisible, setIsClockOutModalVisible] = useState(false);

  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState('');
  const [rawClockIn, setRawClockIn] = useState<Date | null>(null);
  const [timer, setTimer] = useState(0);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [userId, setUserId] = useState<string>(''); 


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

  
  const getWeekRangeString = () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); 

    const formatDatePart = (date: Date) => {
      return date.toLocaleString('en-US', {
        month: 'long',
        day: 'numeric'
      });
    };

    return `Week of ${formatDatePart(startOfWeek)} to ${formatDatePart(endOfWeek)}`;
  };

  useFocusEffect(
    useCallback(() => {

    const currentUser = auth.currentUser;
    if (currentUser) {

      if (currentUser.displayName) {
        const firstName = currentUser.displayName.split(' ')[0];
        setUserName(firstName);
      }
      

      if (currentUser.uid) {
        setUserId(currentUser.uid); 
        console.log('Using user ID:', currentUser.uid);
      }
    }
  
 
    setWeekRange(getWeekRangeString());
  }, [])
);
useEffect(() => {
  if (!userId) return;

    const fetchShiftData = async () => {
      try {

        const res = await fetch('http://10.41.25.237:3000/time/entries');
        const data = await res.json();
        
        if (!data.entries || !Array.isArray(data.entries)) {
          console.error('Invalid data format received from server:', data);
          return;
        }
        
      
        const userIdForFetch = userId;
        

        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay() + 1); 
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6); 
    

        const weeklyLogs = data.entries.filter((entry: any) => {
          const endTime = new Date(entry.clockOut || entry.timestamp);
          return (
            entry.userId?.toString() === userId &&
            typeof entry.duration === 'number' &&
            endTime >= startOfWeek &&
            endTime < endOfWeek
          );
        });
        console.log(`Found ${weeklyLogs.length} logs for userId ${userId}`);


        // Remove potential duplicates
          const uniqueLogsMap = new Map();
          weeklyLogs.forEach((entry: { clockOut: any; timestamp: any; }) => {
            const key = entry.clockOut || entry.timestamp;
            if (!uniqueLogsMap.has(key)) {
              uniqueLogsMap.set(key, entry);
            }
          });

          const uniqueLogs = Array.from(uniqueLogsMap.values());

          const totalSeconds = uniqueLogs.reduce((sum: number, log: any) => {
            return sum + log.duration;
          }, 0);

          const hours = totalSeconds / 3600;
          setHoursWorked(hours);
    

        if (weeklyLogs.length > 0) {
  
          const sortedLogs = [...weeklyLogs].sort((a, b) => 
            new Date(b.clockOut).getTime() - new Date(a.clockOut).getTime()
          );
          
          const lastShift = sortedLogs[0];
    
          const dateStr = new Date(lastShift.clockOut).toLocaleString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
    
          setLastShiftDate(dateStr);
        }
        

        const userEntries = data.entries.filter((entry: any) => entry.userId?.toString() === userId);

        const sortedEntries = [...userEntries].sort((a, b) => {
 
          const aTime = a.clockOut ? new Date(a.clockOut).getTime() : new Date(a.timestamp).getTime();
          const bTime = b.clockOut ? new Date(b.clockOut).getTime() : new Date(b.timestamp).getTime();
          return bTime - aTime;
        });
        
        if (sortedEntries.length > 0) {
          const mostRecentEntry = sortedEntries[0];
          console.log('Most recent entry:', mostRecentEntry);
          
       
          if (mostRecentEntry.type === 'clock-in' && !mostRecentEntry.clockOut) {
  
            console.log('User is currently clocked in');
            setIsClockedIn(true);
            setClockInTime(formatDate(new Date(mostRecentEntry.clockIn)));

            
         
            const clockInTime = new Date(mostRecentEntry.clockIn).getTime();
            const now = new Date().getTime();
            const elapsedSeconds = Math.floor((now - clockInTime) / 1000);
            setTimer(elapsedSeconds);
            
          
            const id = setInterval(() => {
              setTimer(prev => prev + 1);
            }, 1000);
            setIntervalId(id);
          } else {

            console.log('User is currently clocked out');
            setIsClockedIn(false);
            setTimer(0);
            if (intervalId) {
              clearInterval(intervalId);
              setIntervalId(null);
            }
          }
        } else {

          console.log('No entries found, user is not clocked in');
          setIsClockedIn(false);
          setTimer(0);
        }
      } catch (error) {
        console.error('Failed to fetch shift data:', error);
      }
    };
    
    fetchShiftData();


    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [userId]);


  const handleClockAction = () => {
    const now = new Date();
    console.log('Clock action pressed, current state:', isClockedIn ? 'clocked in' : 'not clocked in');
    
    if (!isClockedIn) {

      console.log('Attempting to clock in');
      setIsClockedIn(true);
      setClockInTime(formatDate(now));
      setRawClockIn(now);

  
      fetch('http://10.41.25.237:3000/time/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId,
          type: 'clock-in',
          timestamp: now.toISOString(),
        }),
      })
      .then(res => {
        if (!res.ok) {
          throw new Error('Server returned an error');
        }
        return res.json();
      })
      .then(data => {
        console.log('Clock-in successful:', data);
      })
      .catch(error => {
        console.error('Clock-in failed:', error);
     
        setIsClockedIn(false);
        setClockInTime('');
      });

     
      const id = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
      setIntervalId(id);
    } else {
     
      console.log('Attempting to clock out');

      handleClockOutModal();

      const currentIsClockedIn = isClockedIn; 
      const currentTimer = timer; 
      

      setIsClockedIn(false);
      

      if (intervalId) {
        clearInterval(intervalId);
        setIntervalId(null);
      }
      


      fetch('http://10.41.25.237:3000/time/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId, 
          type: 'clock-out',
          timestamp: now.toISOString(),
          duration: currentTimer,
        }),
      })
      .then(res => {
        if (!res.ok) {
          throw new Error('Server returned an error');
        }
        return res.json();
      })
      .then(data => {
        console.log('Clock-out successful:', data);
        
     
        setHoursWorked(prev => prev + (currentTimer / 3600));
        
   
        setLastShiftDate(formatDate(now));
        
    
        setTimer(0);
      })
      .catch(error => {
        console.error('Clock-out failed:', error);
      
        setIsClockedIn(currentIsClockedIn);
        
      
        if (currentIsClockedIn) {
          const id = setInterval(() => {
            setTimer(prev => prev + 1);
          }, 1000);
          setIntervalId(id);
        }
      });
    }
  };

 
  const handleSaveEntry = (entry: TimeEntry) => {
    console.log('Saving manual entry:', entry);
    
    
    setIsModalVisible(false);
    

  };

  const handleManualEntry = () => {
    setIsModalVisible(true);
  };

  const handleClockOutModal = () => {
    setIsClockOutModalVisible(true);
  }

  const handleViewReport = () => {
    router.replace('/userReports');
  };

 
  const progressPercentage = totalHoursTarget > 0 
    ? Math.min((hoursWorked / totalHoursTarget) * 100, 100) 
    : 0;

  return (
  
      <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
        <ScrollView>
        {/* Header */}
        <View className="mb-6">
          <Text className='text-2xl font-semibold text-gray-800 text-center'>
            Welcome{userName ? ` ${userName}` : ''}! 👋
          </Text>
          <Text className="text-center text-gray-600 mt-1">
            Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>
        
        {/* Weekly Progress Card */}
        <View className='bg-white rounded-lg px-5 py-4 mb-6 shadow-md'>
          <Text className='text-lg font-medium text-gray-800 mb-2'>Weekly Progress</Text>
          <Text className='text-sm text-gray-600 mb-1'>{weekRange}</Text>
          
          <View className='h-2.5 bg-gray-200 rounded-full mb-2 mt-3'>
            <View             
              style={{ width: `${progressPercentage}%` }}
              className="h-full bg-[#1d3f58] rounded-full" />
          </View>
          
          <Text className='text-right text-sm text-gray-600'>
            {hoursWorked.toFixed(1)}/{totalHoursTarget} hours
          </Text>
        </View>

        {/* Clock In/Out Section */}
        <View className='bg-white rounded-lg px-5 py-5 mb-6 shadow-md'>
          <Text className='text-lg font-medium text-gray-800 mb-3'>Time Tracking</Text>
          
          {isClockedIn && (
            <View className="mb-4">
              <Text className='text-center bg-[#e0f9e7] py-2 px-3 rounded-md font-medium'>
                Currently Working: {formatTime(timer)}
              </Text>
              <Text className='text-center text-sm text-gray-600 mt-1'>
                Clocked in at: {clockInTime}
              </Text>
            </View>
          )}

            <View className="items-center my-4">
              <Pressable
                className={`w-4/5 aspect-square max-w-[160px] rounded-full items-center justify-center shadow-md ${
                  isClockedIn 
                    ? 'bg-red-500' 
                    : 'bg-[#3b82f6]'
                }`}
                onPress={handleClockAction}
              >
                <Text className="text-white text-xl font-bold">
                  {isClockedIn ? 'Clock Out' : 'Clock In'}
                </Text>
              </Pressable>
            </View>



        <View className="flex-row space-x-3 mb-6">
        {/* Generate Report Button - Adjusted for side-by-side on small screens */}
        <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
          <FontAwesome5
            name="file-alt"
            size={18}
            color="#4b5563"
            style={{ marginBottom: 6 }}
          />
          <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>View Reports</Text>
          <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>Generate time reports</Text>
          <Button
            onPress={handleViewReport}
            title='View'
            color={Colors.light.buttonPrimary}
            width="100%"
          />
        </View>

        {/* Manual Entry Button - Adjusted for side-by-side on small screens */}
        <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
          <FontAwesome5
            name="calendar-alt"
            size={18}
            color="#4b5563"
            style={{ marginBottom: 6 }}
          />
          <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>Manual Entry</Text>
          <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>Add time manually</Text>
          <Button
            onPress={handleManualEntry}
            title='Enter Time'
            color={Colors.light.buttonSecondary}
            width="100%"
          />
        </View>
      </View>
    </View>
  </ScrollView>

  {/* Manual Entry Modal */}
  <ManualEntryModal
    visible={isModalVisible}
    onClose={() => setIsModalVisible(false)}
    onSave={handleSaveEntry}
    userId={1}
  />

  <ClockOutModal
    visible={isClockOutModalVisible}
    onClose={() => setIsClockOutModalVisible(false)}
    onSave={handleClockOutModal}
    ClockInTime={rawClockIn}
    userId={1}
  />



    </View>

  );
};

export default UserHomeScreen;