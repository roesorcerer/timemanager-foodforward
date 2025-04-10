// screens/UserHomeScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { Colors } from '../constants/Theme';
import Button from '../components/Button';
import ManualEntryModal from '@/screens/ManualEntryModal';
import { TimeEntry } from '../services/TimeEntry';
import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';


// Define your server URL as a constant
const SERVER_URL = 'http://10.41.25.237:3000';
const UserHomeScreen = () => {
  // User and UI state
  const [userId, setUserId] = useState<string>('u2'); // test user hardcoded
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  // Time tracking state
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState('');
  const [timer, setTimer] = useState(0);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  
  // Progress tracking state
  const [lastShiftDate, setLastShiftDate] = useState('No recent shifts');
  const [weekRange, setWeekRange] = useState('');
  const [hoursWorked, setHoursWorked] = useState(0);
  const [totalHoursTarget, setTotalHoursTarget] = useState(10);



  // Utility functions for date and time formatting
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

  // Calculate weekly hours worked
  const calculateWeeklyHours = useCallback((entries: TimeEntry[]) => {
    if (!entries || entries.length === 0) {
      setHoursWorked(0);
      return;
    }

    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); 
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    // Filter logs for current week
    const weeklyLogs = entries.filter(entry => {
      if (!entry) return false;
      const entryDate = entry.clockOut ? new Date(entry.clockOut) : new Date(entry.clockIn);
      return entryDate >= startOfWeek && entryDate <= endOfWeek && entry.duration;
    });
    
    if (weeklyLogs.length === 0) {
      setHoursWorked(0);
      return;
    }
    
    // Calculate total hours
    const totalSeconds = weeklyLogs.reduce((sum, entry) => {
      return sum + (entry.duration || 0);
    }, 0);
    
    const hours = totalSeconds / 3600;
    setHoursWorked(hours);
    
    // Set last shift date if available
    if (weeklyLogs.length > 0) {
      const sortedLogs = [...weeklyLogs].sort((a, b) => {
        const aTime = a.clockOut ? new Date(a.clockOut).getTime() : new Date(a.clockIn).getTime();
        const bTime = b.clockOut ? new Date(b.clockOut).getTime() : new Date(b.clockIn).getTime();
        return bTime - aTime;
      });
      
      const lastShift = sortedLogs[0];
      if (lastShift.clockOut) {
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
    }
  }, []);

  // Clear timer intervals safely
  const clearTimerInterval = useCallback(() => {
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
  }, [intervalId]);

  // Process user entries to find active shifts and calculate hours
  const handleUserEntries = useCallback((entries: TimeEntry[]) => {
    if (!entries || entries.length === 0) {
      console.log('No entries found for user');
      setIsClockedIn(false);
      setCurrentShift(null);
      clearTimerInterval();
      return;
    }
    
    console.log(`Found ${entries.length} entries for user`);
    
    // Look for active shift (clocked in but not out)
    const activeShift = entries.find(entry => 
      entry && entry.isClockedIn > 0 && !entry.clockOut
    );
    
    if (activeShift) {
      console.log('Found active shift:', activeShift);
      setIsClockedIn(true);
      setCurrentShift(activeShift);
      setClockInTime(formatDate(new Date(activeShift.clockIn)));
      
      // Calculate elapsed time for timer
      const clockInTime = new Date(activeShift.clockIn).getTime();
      const now = new Date().getTime();
      const elapsedSeconds = Math.floor((now - clockInTime) / 1000);
      setTimer(elapsedSeconds);
      
      // Clear any existing timer first
      clearTimerInterval();
      
      // Start new timer
      const id = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
      setIntervalId(id);
    } else {
      console.log('No active shift found');
      setIsClockedIn(false);
      setCurrentShift(null);
      setTimer(0);
      clearTimerInterval();
    }
    
    // Calculate weekly hours
    calculateWeeklyHours(entries);
  }, [formatDate, clearTimerInterval, calculateWeeklyHours]);

  // Fetch user time entries from server
  const fetchUserTimeEntries = useCallback(async () => {
    if (!userId) return null;
    
    try {
      console.log('Fetching time entries for user:', userId);
      
      const response = await fetch(`${SERVER_URL}/time/entries/user/${userId}`);
      if (!response.ok) {
        // If endpoint not found, try the general gettime endpoint
        if (response.status === 404) {
          const allEntriesResponse = await fetch(`${SERVER_URL}/time/gettime`);
          if (!allEntriesResponse.ok) {
            throw new Error(`Failed to get time entries: ${allEntriesResponse.status}`);
          }
          
          const data = await allEntriesResponse.json();
          // Filter for this user's entries
          return data.entries.filter((entry: any) => 
            entry && entry.userId && entry.userId.toString() === userId.toString()
          );
        } else {
          throw new Error(`Failed to get user entries: ${response.status}`);
        }
      } else {
        const data = await response.json();
        return data.entries;
      }
    } catch (error) {
      console.error('Error fetching time entries:', error instanceof Error ? error.message : String(error));
      return null;
    }
  }, [userId]);

  // Check for active shifts and update state
  const checkForActiveShift = useCallback(async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      const entries = await fetchUserTimeEntries();
      
      if (entries) {
        handleUserEntries(entries);
      }
    } catch (error) {
      console.error('Error checking for active shifts:', error instanceof Error ? error.message : String(error));
      Alert.alert(
        'Error',
        'Failed to check your current status. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId, fetchUserTimeEntries, handleUserEntries]);



  const handleClockAction = useCallback(async (): Promise<void> => {
    if (isLoading) return;
    setIsLoading(true);
  
    try {
      if (!userId) {
        Alert.alert('Error', 'User ID not set. Please log in again.');
        setIsLoading(false);
        return;
      }
  
      // ========= CLOCK IN =========
      if (!isClockedIn) {
        const now = new Date();
        // Optimistic UI update
        setIsClockedIn(true);
        setClockInTime(formatDate(now));
        // Clear any previous timer
        if (intervalId) {
          clearInterval(intervalId);
          setIntervalId(null);
        }
        // Start a new timer
        const newIntervalId = setInterval(() => setTimer(prev => prev + 1), 1000);
        setIntervalId(newIntervalId);
  
        const payload = {
          userId: userId,
          clockInTime: now.toISOString(),
          isClockedIn: true,
          clockOutTime: null,
          hours_worked: null,
        };
  
        console.log('Clock-in payload:', payload);
  
        const response = await fetch(`${SERVER_URL}/time/createtime`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
  
        let data: any;
        if (typeof response.json === 'function') {
          data = await response.json();
        } else {
          data = await response.text();
          console.error('Response does not support .json():', data);
        }
  
        if (!response.ok) {
          console.error(`Clock-in failed. Status: ${response.status}`, data);
          Alert.alert('Error', data.error || 'Failed to clock in');
          // Revert UI changes if needed
          setIsClockedIn(false);
          clearInterval(newIntervalId);
          setIntervalId(null);
          setIsLoading(false);
          return;
        }
  
        console.log('Clock-in successful:', data);
        setCurrentShift(data.entry);
        setTimer(0);
  
      // ========= CLOCK OUT =========
      } else {
        if (!currentShift) {
          Alert.alert('Error', 'No active shift found to clock out.');
          setIsLoading(false);
          return;
        }
  
        const now = new Date();
        const clockInTimeMs = new Date(currentShift.clockIn).getTime();
        const duration = Math.floor((now.getTime() - clockInTimeMs) / 1000);
  
        const payload = {
          userId: userId,
          shiftId: currentShift.id, // use the primary key from the DB
          clockOutTime: now.toISOString(),
          duration: duration,
          isClockedIn: false,
        };
  
        console.log('Clock-out payload:', payload);
  
        const response = await fetch(`${SERVER_URL}/time/updatetime`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
  
        let data: any;
        if (typeof response.json === 'function') {
          data = await response.json();
        } else {
          data = await response.text();
          console.error('Response does not support .json():', data);
        }
  
        if (!response.ok) {
          console.error(`Clock-out failed. Status: ${response.status}`, data);
          Alert.alert('Error', data.error || 'Failed to clock out');
          setIsLoading(false);
          return;
        }
  
        console.log('Clock-out successful:', data);
        // Clear active shift and timer
        if (intervalId) {
          clearInterval(intervalId);
          setIntervalId(null);
        }
        setIsClockedIn(false);
        setCurrentShift(null);
        setClockInTime('');
        setTimer(0);
      }
    } catch (error: unknown) {
      console.error('Clock action error:', error);
      Alert.alert('Error', 'An unexpected error occurred during clock action.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, isClockedIn, userId, currentShift, intervalId, formatDate]);
  



        useEffect(() => {
    if (!userId) return;
    
    
    checkForActiveShift();
    
   
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [userId]);

  // Handle manual entry submission
  const handleSaveEntry = useCallback((entry: TimeEntry) => {
    console.log('Saving manual entry:', entry);
    setIsModalVisible(false);
    
    // Refresh data after manual entry
    checkForActiveShift();
  }, [checkForActiveShift]);

  // Navigate to reports screen
  const handleViewReport = useCallback(() => {
    router.push('/(tabs)/home');
  }, []);

  // Calculate progress percentage for weekly goal
  const progressPercentage = totalHoursTarget > 0 
    ? Math.min((hoursWorked / totalHoursTarget) * 100, 100) 
    : 0;

  return (
    <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
      <ScrollView>
        {/* Header */}
        <View className="mb-6">
          <Text className='text-2xl font-semibold text-gray-800 text-center'>
            Welcome : ''! 👋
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
              disabled={isLoading}
              style={{
                width: 160,
                height: 160,
                borderRadius: 80,
                backgroundColor: isClockedIn ? '#ef4444' : '#3b82f6',
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: '#000',
                shadowOpacity: 0.25,
                shadowRadius: 4,
                elevation: 5,
                opacity: isLoading ? 0.7 : 1
              }}
              onPress={handleClockAction}
            >
              <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>
                {isLoading ? 'Processing...' : (isClockedIn ? 'Clock Out' : 'Clock In')}
              </Text>
            </Pressable>
          </View>

          <View className="flex-row space-x-3 mb-6">
            {/* Generate Report Button */}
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

            {/* Manual Entry Button */}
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
                onPress={() => setIsModalVisible(true)}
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
        userId={''}
      />
    </View>
  );
};

export default UserHomeScreen;