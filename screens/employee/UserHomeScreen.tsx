import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import Button from '../../components/Button';
import ManualEntryModal from '@/screens/employee/ManualEntryModal';
import { Colors } from '../../constants/Theme';
import { useClockShift } from '../../hooks/useClockShift';
import { useUserInfo } from '../../hooks/useUserInfo';
import timeService from '../../services/timeService';
import { auth } from '../../config/firebase';
import ClockOutModal from './ClockOutModal';
import { router } from 'expo-router';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { API_URL } from '../../config/env';
import { Task } from '../../models/Task';

const UserHomeScreen = () => {
  const { user } = useHeaderUser();
  const userId = user?.id || '';

  const {
    userInfo,
    loading: userInfoLoading,
    error: userInfoError,
    refreshUserInfo,
  } = useUserInfo(userId);
  
  const maxWeeklyHours = userInfo?.max_hours ?? 10;

  const {
    userEntries,
    currentShift,
    isClockedIn,
    setIsClockedIn,
    loading: timeManagementLoading,
    error,
    weeklyShifts,
    fetchUserData,
    refresh
  } = useTimeManagement(userId);
  
  const {
    timer,
    weeklyHours,
    clockIn,
    clockOut,
    clockOutWithDetails,
    loading: clockShiftLoading
  } = useClockShift(userId, maxWeeklyHours, undefined, isClockedIn, setIsClockedIn);

  const loading = timeManagementLoading || clockShiftLoading;


  const [description, setDescription] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [isManualModalVisible, setIsManualModalVisible] = useState(false);
  const [isClockOutModalVisible, setIsClockOutModalVisible] = useState(false);
  const [taskOptions, setTaskOptions] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);



  useEffect(() => {
    if (userId) {
      fetchUserData();
      fetchTasks();
    }
  }, [userId, fetchUserData]);

  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      const response = await fetch(`${API_URL}/api/tasks`);
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      const data = await response.json();
      setTaskOptions(data.tasks || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      Alert.alert('Error', 'Failed to load tasks. Please try again.');
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleSaveManualEntry = async () => {
    setIsManualModalVisible(false);
    await fetchUserData();
  };

  const handleClockButtonPress = async () => {
    if (isClockedIn) {
      setIsClockOutModalVisible(true);
    } else {
      try {
        await clockIn();
        // Refresh data after clock in
        await fetchUserData();
      } catch (error) {
        console.error('Error handling clock in:', error);
        Alert.alert('Error', 'Failed to clock in. Please try again.');
      }
    }
  };


  const handleConfirmClockOut = async () => {
    if (!selectedTask) {
      Alert.alert('Error', 'Please select a task');
      return;
    }
    
    try {
      console.log('Clocking out with task:', selectedTask, 'and description:', description);
      await clockOutWithDetails(selectedTask, description);
      setIsClockOutModalVisible(false);
      setSelectedTask('');
      setDescription('');
      // Refresh the data after successful clock out
      await fetchUserData();
    } catch (error) {
      console.error('Error clocking out:', error);
      Alert.alert('Error', 'Failed to clock out. Please try again.');
    }
  };

  const getWeekRangeString = () => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - start.getDay() + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `Week of ${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} to ${end.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
  };

  const clockInTime = currentShift?.clockIn ? new Date(currentShift.clockIn).toLocaleString('en-US', {
    month: '2-digit', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true
  }) : '';

  const weekRange = getWeekRangeString();

  // Calculate non-rejected submitted hours from the time management data
  const weeklySubmittedHours = weeklyShifts.reduce((total, shift) => total + (shift.duration || 0) / 3600, 0);
  const weeklyPercentage = (weeklySubmittedHours / maxWeeklyHours) * 100;


  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Button
          onPress={refresh}
          title="Retry"
          color={Colors.light.buttonPrimary}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Welcome {user?.name}! 👋</Text>
          <Text style={styles.headerSubtitle}>Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        </View>

        {/* Weekly Progress Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Progress</Text>
          <Text style={styles.cardSubtext}>{weekRange}</Text>
          
          {/* Exceeded Hours Warning */}
          {weeklySubmittedHours > maxWeeklyHours && (
            <Text style={styles.exceededText}>You've exceeded maximum weekly hours</Text>
          )}

          {/* Progress Bar*/}
          <View style={styles.progressBar}>
            <View style={[styles.progressBarFill, {width: `${Math.min(weeklyPercentage, 100)}%`, backgroundColor: weeklySubmittedHours > maxWeeklyHours ? '#dc2626' : '#16a34a', }]} />
          </View>

          {/* Hours Text */}
          <View style={styles.progressTextContainer}>
            <Text style={styles.progressText}>
              <Text style={{ color:  weeklySubmittedHours > maxWeeklyHours ? '#dc2626' : '#16a34a' }}>{weeklySubmittedHours.toFixed(1)}</Text>
              /{maxWeeklyHours} hours
            </Text>
          </View>
        </View>

        {/* Clock In/Out Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Time Tracking</Text>

          {isClockedIn && (
            <View style={styles.activeTracking}>
              <Text style={styles.activeTrackingText}>Currently Working: {formatTime(timer)}</Text>
              <Text style={styles.clockedInTime}>Clocked in at: {clockInTime}</Text>
            </View>
          )}

          <View style={styles.clockButtonContainer}>
            <Pressable
              disabled={loading}
              style={[styles.clockButton, { backgroundColor: isClockedIn ? '#ef4444' : '#3b82f6', opacity: loading ? 0.7 : 1 }]}
              onPress={handleClockButtonPress}
            >
              <Text style={styles.clockButtonText}>
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Manual Entry and Reports Buttons */}
        <View style={styles.actionButtonsContainer}>
          <Pressable
            style={styles.actionButton}
            onPress={() => router.push('/userReports')}
          >
            <FontAwesome5 name="chart-bar" size={24} color="#4b5563" />
            <Text style={styles.actionButtonTitle}>Reports</Text>
            <Text style={styles.actionButtonSubtext}>View time reports</Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => setIsManualModalVisible(true)}
          >
            <FontAwesome5 name="calendar-plus" size={24} color="#4b5563" />
            <Text style={styles.actionButtonTitle}>Manual Entry</Text>
            <Text style={styles.actionButtonSubtext}>Add time manually</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Modals */}
      <ManualEntryModal
        visible={isManualModalVisible}
        onClose={() => setIsManualModalVisible(false)}
        onSave={handleSaveManualEntry}
        userId={userId}
        shiftId=""
        taskId={selectedTask}
        setTaskId={setSelectedTask}
        description={description}
        setDescription={setDescription}
      />

      <ClockOutModal
        visible={isClockOutModalVisible}
        onClose={() => {
          setIsClockOutModalVisible(false);
          setSelectedTask('');
          setDescription('');
        }}
        onConfirm={handleConfirmClockOut}
        taskId={selectedTask}
        setTaskId={setSelectedTask}
        description={description}
        setDescription={setDescription}
        availableTasks={taskOptions}
        loading={loadingTasks}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'red',
    marginBottom: 20,
  },

  exceededText: {
    color: '#dc2626', 
    fontSize: 14,
    marginTop: 4,
    fontWeight: '500',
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
    flexDirection: 'row',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressTextContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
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
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionButton: {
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
  actionButtonTitle: {
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  actionButtonSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default UserHomeScreen;