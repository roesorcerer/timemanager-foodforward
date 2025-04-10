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
const SERVER_URL = 'http://10.140.7.138:3000';

// Types for better type safety
interface Shift {
  shiftId: string;
  userId: string;
  clockIn: string;
  clockOut: string | null;
  isClockedIn: boolean;
  duration: number | null;
}

const UserHomeScreen = () => {
  // User and UI state
  const [userName, setUserName] = useState('');
  const { userId } = useLocalSearchParams();
  const [localUserId, setLocalUserId] = useState(userId ?? '');
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  // Time tracking state
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState('');
  const [timer, setTimer] = useState(0);
  const [currentShift, setCurrentShift] = useState<Shift | null>(null);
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
  const calculateWeeklyHours = useCallback((entries: Shift[]) => {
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
  const handleUserEntries = useCallback((entries: Shift[]) => {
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
      entry && entry.isClockedIn === true && !entry.clockOut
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

  // Handle clock in action
  const handleClockIn = useCallback(async () => {
    try {
      console.log('Attempting to clock in');
      const now = new Date();
      
      // Create the request payload
      const payload = {
        userId: userId,
        clockInTime: now.toISOString(),
        isClockedIn: true,
        clockOutTime: null,
        hours_worked: null
      };
      
      console.log('Clock-in payload:', payload);
      
      // Send the request to server
      const response = await fetch(`${SERVER_URL}/time/createtime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      const responseData = await response.json();
      
      if (!response.ok) {
        console.error(`Clock-in failed. Status: ${response.status}`, responseData);
        
        // If user already has an active shift, retrieve and use it
        if (responseData.activeShift) {
          console.log('User already has an active shift, using it:', responseData.activeShift);
          
          // Clear any existing timer
          clearTimerInterval();
          
          // Set state with active shift data
          setCurrentShift(responseData.activeShift);
          setIsClockedIn(true);
          setClockInTime(formatDate(new Date(responseData.activeShift.clockIn)));
          
          // Calculate elapsed time for timer
          const clockInTime = new Date(responseData.activeShift.clockIn).getTime();
          const now = new Date().getTime();
          const elapsedSeconds = Math.floor((now - clockInTime) / 1000);
          setTimer(elapsedSeconds);
          
          // Start timer
          const id = setInterval(() => {
            setTimer(prev => prev + 1);
          }, 1000);
          setIntervalId(id);
          
          return true;
        } else {
          throw new Error(responseData.error || 'Failed to clock in');
        }
      } else {
        console.log('Clock-in successful:', responseData);
        
        // Clear any existing timer
        clearTimerInterval();
        
        // Update local state
        setIsClockedIn(true);
        setClockInTime(formatDate(now));
        setCurrentShift(responseData.entry);
        
        // Start the timer
        const id = setInterval(() => {
          setTimer(prev => prev + 1);
        }, 1000);
        setIntervalId(id);
        
        return true;
      }
    } catch (error) {
      console.error('Clock-in failed:', error instanceof Error ? error.message : String(error));
      Alert.alert(
        'Error',
        `Failed to clock in: ${error instanceof Error ? error.message : String(error)}`
      );
      return false;
    }
  }, [userId, formatDate, clearTimerInterval]);

  // Handle clock out action
  const handleClockOut = useCallback(async () => {
    if (!currentShift) {
      console.error('No current shift found. Cannot clock out.');
      Alert.alert('Error', 'Unable to clock out: no active shift found.');
      return false;
    }
    
    try {
      console.log('Attempting to clock out with shift:', currentShift);
      const now = new Date();
      const clockInTime = new Date(currentShift.clockIn).getTime();
      const duration = Math.floor((now.getTime() - clockInTime) / 1000); // in seconds
      
      // Clear the timer first
      clearTimerInterval();
      
      // Update UI state BEFORE the API call for better user experience
      setIsClockedIn(false);
      setCurrentShift(null);
      setTimer(0);
      
      // Create the request payload
      const payload = {
        userId: currentShift.userId,
        shiftId: currentShift.shiftId,
        clockOutTime: now.toISOString(),
        duration: duration,
        isClockedIn: false
      };
      
      console.log('Clock-out payload:', payload);
      
      // Send the request to server
      const response = await fetch(`${SERVER_URL}/time/updatetime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const responseData = await response.json();
        console.error(`Clock-out failed. Status: ${response.status}`, responseData);
        throw new Error(responseData.error || 'Failed to clock out');
      }
      
      const responseData = await response.json();
      console.log('Clock-out successful:', responseData);
      
      // Refresh data to update weekly hours
      setTimeout(() => {
        checkForActiveShift();
      }, 500);
      
      return true;
    } catch (error) {
      console.error('Clock-out failed:', error instanceof Error ? error.message : String(error));
      Alert.alert(
        'Warning',
        'The app may have failed to communicate your clock-out to the server. Please refresh your status.'
      );
      
      // Even if there's an error, check server state to sync UI
      setTimeout(() => {
        checkForActiveShift();
      }, 1000);
      
      return false;
    }
  }, [currentShift, clearTimerInterval, checkForActiveShift]);

        // Main clock action handler
        const handleClockAction = useCallback(async (): Promise<void> => {
          if (isLoading) return;
          
          try {
            setIsLoading(true);
            console.log('Clock action pressed, current state:', isClockedIn ? 'clocked in' : 'not clocked in');
            
            if (!userId) {
              Alert.alert('Error', 'User ID not set. Please log in again.');
              setIsLoading(false);
              return;
            }
            
            // CLOCK IN - Immediately update UI
            if (!isClockedIn) {
              // First update local state for immediate UI feedback
              setIsClockedIn(true);
              
              const now = new Date();
              setClockInTime(formatDate(now));
              
              // Clear any existing timer
              if (intervalId) {
                clearInterval(intervalId);
                setIntervalId(null);
              }
              
              // Start a new timer
              const id = setInterval(() => {
                setTimer(prev => prev + 1);
              }, 1000);
              setIntervalId(id);
              
              // Create payload for API
              const payload = {
                userId: userId,
                clockInTime: now.toISOString(),
                isClockedIn: true,
                clockOutTime: null,
                hours_worked: null
              };
              
              // Then make the API call
              fetch(`${SERVER_URL}/time/createtime`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
              })
              .then(response => response.json())
              .then(data => {
                if (data.entry) {
                  console.log('Clock in successful:', data);
                  setCurrentShift(data.entry || data.activeShift);
                } else if (data.activeShift) {
                  setCurrentShift(data.activeShift);
                }
              })
              .catch(error => {
                console.error('API error:', error);
                // Keep UI state as is for better UX
              });
            } else {
              // For clock out, we'll do the same - update UI first
              setIsClockedIn(false);
              
              // Clear the timer
              if (intervalId) {
                clearInterval(intervalId);
                setIntervalId(null);
              }
              
              // Reset timer display
              setTimer(0);
              
              // Then handle the API call
              if (currentShift) {
                const now = new Date();
                const clockInTime = new Date(currentShift.clockIn).getTime();
                const duration = Math.floor((now.getTime() - clockInTime) / 1000);
                
                const payload = {
                  userId: currentShift.userId,
                  shiftId: currentShift.shiftId,
                  clockOutTime: now.toISOString(),
                  duration: duration,
                  isClockedIn: false
                };
                
                fetch(`${SERVER_URL}/time/updatetime`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload),
                })
                .then(response => response.json())
                .then(data => {
                  console.log('Clock out successful:', data);
                  setCurrentShift(null);
                })
                .catch(error => {
                  console.error('Clock out API error:', error);
                  // Keep UI state as is
                });
              }
            }
          } catch (error) {
            console.error('Clock action error:', error);
          } finally {
            setIsLoading(false);
          }
        }, [isLoading, userId, isClockedIn, intervalId, currentShift, formatDate]);


        useEffect(() => {
    if (!userId) return;
    
    // Check for active shifts
    checkForActiveShift();
    
    // Cleanup interval when component unmounts
    return () => {
      clearTimerInterval();
    };
  }, [userId, checkForActiveShift, clearTimerInterval]);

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