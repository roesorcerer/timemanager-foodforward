// screens/employee/UserHomeScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, Alert, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { Colors } from '../constants/Theme';
import Button from '../components/Button';
import ManualEntryModal from '../screens/employee/ManualEntryModal';
import { API_URL } from '../config/env';

const UserHomeScreen = () => {
  // User and UI state
  const [userId, setUserId] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  // Time tracking state
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState('');
  const [timer, setTimer] = useState(0);
  const [currentShift, setCurrentShift] = useState<any | null>(null);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  
  // Progress tracking state
  const [lastShiftDate, setLastShiftDate] = useState('No recent shifts');
  const [weekRange, setWeekRange] = useState('');
  const [hoursWorked, setHoursWorked] = useState(0);
  const [totalHoursTarget, setTotalHoursTarget] = useState(10);

  // Get current user on component mount
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUserId(currentUser.uid);
      setUserName(currentUser.displayName || 'User');
      setWeekRange(getWeekRangeString());
    } else {
      console.log('No authenticated user found');
      // Optionally redirect to login
      // router.replace('/');
    }
  }, []);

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
  const calculateWeeklyHours = useCallback((entries: any[]) => {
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
    
    // Filter logs for current week (looking at SQLite format)
    const weeklyLogs = entries.filter(entry => {
      if (!entry) return false;
      
      // Handle both clockOut and clockIn date formats
      let entryDate;
      if (entry.clockOut) {
        entryDate = new Date(entry.clockOut);
      } else if (entry.clockIn) {
        entryDate = new Date(entry.clockIn);
      } else {
        return false;
      }
      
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
  const handleUserEntries = useCallback((entries: any[]) => {
    if (!entries || entries.length === 0) {
      console.log('No entries found for user');
      setIsClockedIn(false);
      setCurrentShift(null);
      clearTimerInterval();
      return;
    }
    
    console.log(`Found ${entries.length} entries for user`);
    
    // Look for active shift (clocked in but not out)
    // In SQLite: isClockedIn = 1, clockOut = null
    const activeShift = entries.find(entry => 
      entry && 
      ((entry.isClockedIn === 1 || entry.isClockedIn === true) && !entry.clockOut)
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
      
      // Using the SQLite-based endpoint
      const response = await fetch(`${API_URL}/time/entries/user/${userId}`);
      if (!response.ok) {
        throw new Error(`Failed to get time entries: ${response.status}`);
      }
      
      const data = await response.json();
      return data.entries || [];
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

  // Handle clock in/out actions
  const handleClockAction = useCallback(async () => {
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
        const nowISOString = now.toISOString();
        
        const payload = {
          userId: userId,
          clockInTime: nowISOString,
          isClockedIn: true,
          clockOutTime: null,
          hours_worked: null,
        };
  
        console.log('Clock-in payload:', payload);
  
        const response = await fetch(`${API_URL}/time/createtime`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
  
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Clock-in failed. Status: ${response.status}`, errorText);
          Alert.alert('Error', `Failed to clock in: ${errorText || response.statusText}`);
          setIsLoading(false);
          return;
        }
  
        const data = await response.json();
        console.log('Clock-in successful:', data);
        
        // Update UI
        setIsClockedIn(true);
        setClockInTime(formatDate(now));
        setCurrentShift(data.entry);
        setTimer(0);
        
        // Start timer
        if (intervalId) {
          clearInterval(intervalId);
        }
        const newIntervalId = setInterval(() => setTimer(prev => prev + 1), 1000);
        setIntervalId(newIntervalId);
  
      // ========= CLOCK OUT ========= 
      } else {
        if (!currentShift) {
          Alert.alert('Error', 'No active shift found to clock out.');
          setIsLoading(false);
          return;
        }
  
        const now = new Date();
        const nowISOString = now.toISOString();
  
        const payload = {
          userId: userId,
          shiftId: currentShift.id, 
          clockOutTime: nowISOString,
        };
  
        console.log('Clock-out payload:', payload);
  
        const response = await fetch(`${API_URL}/time/updatetime`, {
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
  
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Clock-out failed. Status: ${response.status}`, errorText);
          Alert.alert('Error', `Failed to clock out: ${errorText || response.statusText}`);
          setIsLoading(false);
          return;
        }
  
        const data = await response.json();
        console.log('Clock-out successful:', data);
        
        // Update UI state
        if (intervalId) {
          clearInterval(intervalId);
          setIntervalId(null);
        }
        setIsClockedIn(false);
        setCurrentShift(null);
        setClockInTime('');
        setTimer(0);
        
        // Refresh the weekly hours
        checkForActiveShift();
      }
    } catch (error) {
      console.error('Clock action error:', error);
      Alert.alert('Error', 'An unexpected error occurred during clock action.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, isClockedIn, userId, currentShift, intervalId, formatDate, checkForActiveShift]);

  // Load initial data when userId is available
  useEffect(() => {
    if (!userId) return;
    
    checkForActiveShift();
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [userId, checkForActiveShift]);

  // Handle manual entry submission
  const handleSaveEntry = useCallback((entry: any) => {
    console.log('Saving manual entry:', entry);
    setIsModalVisible(false);
    
    // Refresh data after manual entry
    checkForActiveShift();
  }, [checkForActiveShift]);

  // Navigate to reports screen
  const handleViewReport = useCallback(() => {
    router.push('/(tabs)/userReports');
  }, []);

  // Calculate progress percentage for weekly goal
  const progressPercentage = totalHoursTarget > 0 
    ? Math.min((hoursWorked / totalHoursTarget) * 100, 100) 
    : 0;

  return (
    <View style={styles.container}>
    <ScrollView>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Welcome {userName}! 👋
        </Text>
        <Text style={styles.headerSubtitle}>
          Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </Text>
      </View>
      
      {/* Weekly Progress Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Progress</Text>
        <Text style={styles.cardSubtext}>{weekRange}</Text>
        
        <View style={styles.progressBar}>
          <View style={[styles.progressBarFill, { width: `${progressPercentage}%` }]} />
        </View>
        
        <Text style={styles.progressText}>
          {hoursWorked.toFixed(1)}/{totalHoursTarget} hours
        </Text>
      </View>

      {/* Clock In/Out Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Time Tracking</Text>
        
        {isClockedIn && (
          <View style={styles.activeTracking}>
            <Text style={styles.activeTrackingText}>
              Currently Working: {formatTime(timer)}
            </Text>
            <Text style={styles.clockedInTime}>
              Clocked in at: {clockInTime}
            </Text>
          </View>
        )}

        <View style={styles.clockButtonContainer}>
          <Pressable
            disabled={isLoading}
            style={[
              styles.clockButton, 
              { backgroundColor: isClockedIn ? '#ef4444' : '#3b82f6', opacity: isLoading ? 0.7 : 1 }
            ]}
            onPress={handleClockAction}
          >
            <Text style={styles.clockButtonText}>
              {isLoading ? 'Processing...' : (isClockedIn ? 'Clock Out' : 'Clock In')}
            </Text>
          </Pressable>
        </View>

        <View style={styles.actionButtonsRow}>
          {/* Generate Report Button */}
          <View style={styles.actionCard}>
            <FontAwesome5
              name="file-alt"
              size={18}
              color="#4b5563"
              style={styles.actionIcon}
            />
            <Text style={styles.actionTitle} numberOfLines={1}>View Reports</Text>
            <Text style={styles.actionDescription} numberOfLines={2}>Generate time reports</Text>
            <Button
              onPress={handleViewReport}
              title='View'
              color={Colors.light.buttonPrimary}
              width="100%"
            />
          </View>

          {/* Manual Entry Button */}
          <View style={styles.actionCard}>
            <FontAwesome5
              name="calendar-alt"
              size={18}
              color="#4b5563"
              style={styles.actionIcon}
            />
            <Text style={styles.actionTitle} numberOfLines={1}>Manual Entry</Text>
            <Text style={styles.actionDescription} numberOfLines={2}>Add time manually</Text>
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
      userId={userId}
    />
  </View>
);
};

const styles = StyleSheet.create({
container: {
  flex: 1,
  backgroundColor: '#eef3f9',
  padding: 24,
},
header: {
  marginBottom: 24,
},
headerTitle: {
  fontSize: 24,
  fontWeight: '600',
  color: '#1f2937',
  textAlign: 'center',
},
headerSubtitle: {
  fontSize: 14,
  color: '#6b7280',
  textAlign: 'center',
  marginTop: 4,
},
card: {
  backgroundColor: 'white',
  borderRadius: 12,
  padding: 20,
  marginBottom: 24,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 2,
},
cardTitle: {
  fontSize: 18,
  fontWeight: '500',
  color: '#1f2937',
  marginBottom: 8,
},
cardSubtext: {
  fontSize: 14,
  color: '#6b7280',
  marginBottom: 4,
},
progressBar: {
  height: 10,
  backgroundColor: '#e5e7eb',
  borderRadius: 5,
  marginVertical: 12,
},
progressBarFill: {
  height: '100%',
  backgroundColor: '#1d3f58',
  borderRadius: 5,
},
progressText: {
  fontSize: 14,
  color: '#6b7280',
  textAlign: 'right',
},
activeTracking: {
  marginBottom: 16,
},
activeTrackingText: {
  textAlign: 'center',
  backgroundColor: '#e0f9e7',
  padding: 8,
  borderRadius: 8,
  fontWeight: '500',
},
clockedInTime: {
  textAlign: 'center',
  fontSize: 14,
  color: '#6b7280',
  marginTop: 4,
},
clockButtonContainer: {
  alignItems: 'center',
  marginVertical: 16,
},
clockButton: {
  width: 160,
  height: 160,
  borderRadius: 80,
  justifyContent: 'center',
  alignItems: 'center',
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowRadius: 4,
  elevation: 5,
},
clockButtonText: {
  color: 'white',
  fontSize: 20,
  fontWeight: 'bold',
},
actionButtonsRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 24,
},
actionCard: {
  flex: 1,
  backgroundColor: 'white',
  borderRadius: 12,
  padding: 12,
  marginHorizontal: 6,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 3,
  elevation: 2,
},
actionIcon: {
  marginBottom: 6,
},
actionTitle: {
  fontWeight: 'bold',
  color: '#1f2937',
  marginBottom: 4,
},
actionDescription: {
  fontSize: 12,
  color: '#6b7280',
  marginBottom: 8,
},
});

export default UserHomeScreen;