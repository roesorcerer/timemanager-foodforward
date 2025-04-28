import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import Button from '../../components/Button';
import ManualEntryModal from '@/screens/employee/ManualEntryModal';
import { Colors } from '../../constants/Theme';
import { useClockShift } from '../../hooks/useClockShift';
import { auth } from '../../config/firebase';
import ClockOutModal from './ClockOutModal';
import { router } from 'expo-router';
import { 
  useTaskList, 
  useCreateTask, 
  useUpdateTask, 
  useDeleteTask 
} from '../../hooks/useTasks';
import { Tasks } from '@/models/Tasks';
import { API_URL } from '@/config/env';
import { useHeaderUser } from '../../context/HeaderUserContext';// should probable be just user context... 

const UserHomeScreen = () => {
  const { user, loading: userLoading } = useHeaderUser();
  const userId = user?.id || '';
  const userName = user?.name || 'User';
  const maxWeeklyHours = 40;
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());

  // Debug logging
  console.log('[UserHomeScreen] user:', user, 'currentUser:', auth.currentUser, 'userId:', userId, 'userLoading:', userLoading);

 // 1. Fetch & refresh tasks
 const {
  tasks,
  loading: tasksLoading,
  error: tasksError,
  refreshTasks
} = useTaskList();

// 2. Create  might need to remove 
const {
  createTask,
  loading: creatingTask,
  error: createError
} = useCreateTask();

// 3. Update  might need to remove 
const {
  updateTask,
  loading: updatingTask,
  error: updateError
} = useUpdateTask();

// 4. Delete
const {
  deleteTask,
  loading: deletingTask,
  error: deleteError
} = useDeleteTask();
  const {
    isClockedIn,
    currentShift,
    clockInTime,
    timer,
    approvedHours,
    pendingHours,
    loading: clockLoading,
    clockIn,
    clockOut,
    clockOutWithDetails,
    refreshState
  } = useClockShift(userId, maxWeeklyHours, selectedWeek);
  const [description, setDescription] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isClockOutModalVisible, setIsClockOutModalVisible] = useState(false);
  const [isAddModalVisible, setAddModalVisible]      = useState(false);
  const [isEditModalVisible, setEditModalVisible]    = useState(false);
  const [taskToEdit, setTaskToEdit]                  = useState<Tasks | null>(null);
  const [newTaskName, setNewTaskName]                = useState('');
  const [newTaskDesc, setNewTaskDesc]                = useState('');
  const [taskOptions, setTaskOptions] = useState<string[]>([]);
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    });
  };

  const handleSaveEntry = () => {
    setIsModalVisible(false);
  };


  const handleClockButtonPress = () => {
    if (userLoading) {
      Alert.alert('Please wait', 'Loading user data...');
      return;
    }
    if (!userId) {
      Alert.alert('Error', 'Please sign in to clock in/out');
      return;
    }
    if (isClockedIn) {
      setIsClockOutModalVisible(true);
    } else {
      clockIn();
    }
  };
  const handleConfirmClockOut = () => {
    clockOutWithDetails(selectedTask, description); // from useClockShift
    setIsClockOutModalVisible(false);
  };

  const getWeekRangeString = (date: Date) => {
    const { startOfWeek, endOfWeek } = calculateWeekBoundaries(date);
    return `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  const calculateWeekBoundaries = (date: Date) => {
    const week = new Date(date);
    const day = week.getUTCDay(); // 0 (Sun) - 6 (Sat)
    const startOfWeek = new Date(Date.UTC(
      week.getUTCFullYear(),
      week.getUTCMonth(),
      week.getUTCDate() - day,
      0, 0, 0, 0
    ));
    const endOfWeek = new Date(Date.UTC(
      week.getUTCFullYear(),
      week.getUTCMonth(),
      week.getUTCDate() - day + 6,
      23, 59, 59, 999
    ));
    return { startOfWeek, endOfWeek };
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedWeek);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setSelectedWeek(newDate);
  };

  const weekRange = getWeekRangeString(selectedWeek);
  
  // Calculate progress percentages
  const totalHours = approvedHours + pendingHours;
  const progressPercentage = Math.min((totalHours / maxWeeklyHours) * 100, 100);
  const approvedPercentage = Math.min((approvedHours / maxWeeklyHours) * 100, 100);
  const pendingPercentage = Math.min((pendingHours / maxWeeklyHours) * 100, 100);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch(`${API_URL}/api/tasks`);
        if (!res.ok) throw new Error('Failed to fetch tasks');
        const data = await res.json();
        const taskNames = data.tasks.map((t: any) => t.name);
        setTaskOptions(taskNames);
      } catch (err) {
        console.error('Failed to load tasks:', err);
      }
    };
  
    fetchTasks();
  }, []);

  // Only show loading if userLoading is true
  if (userLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading user data...</Text>
      </View>
    );
  }

  // Only show sign-in prompt if user is not present
  if (!userId) {
    return (
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Please sign in to continue</Text>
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
          <View style={styles.weekNavigation}>
            <Pressable 
              style={styles.navButton}
              onPress={() => navigateWeek('prev')}
            >
              <FontAwesome5 name="chevron-left" size={16} color="#1f2937" />
            </Pressable>
            
            <Text style={styles.cardTitle}>Weekly Progress</Text>
            
            <Pressable 
              style={styles.navButton}
              onPress={() => navigateWeek('next')}
            >
              <FontAwesome5 name="chevron-right" size={16} color="#1f2937" />
            </Pressable>
          </View>
          
          <Text style={styles.cardSubtext}>{weekRange}</Text>

          <View style={styles.progressBar}>
            {/* Approved hours (green) */}
            <View 
              style={[
                styles.progressBarFill, 
                { 
                  width: `${approvedPercentage}%`,
                  backgroundColor: '#4CAF50'
                }
              ]} 
            />
            {/* Pending hours (blue) */}
            <View 
              style={[
                styles.progressBarFill, 
                { 
                  width: `${pendingPercentage}%`,
                  backgroundColor: '#2196F3',
                  position: 'absolute',
                  left: `${approvedPercentage}%`
                }
              ]} 
            />
          </View>

          <View style={styles.progressTextContainer}>
            <Text style={styles.progressText}>
              Approved: {approvedHours.toFixed(1)}/{maxWeeklyHours} hours
            </Text>
            <Text style={[styles.progressText, { color: '#2196F3' }]}>
              Pending: {pendingHours.toFixed(1)} hours
            </Text>
          </View>
        </View>

        {/* Clock In/Out Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Time Tracking</Text>

          {isClockedIn && (
            <View style={styles.activeTracking}>
              <Text style={styles.activeTrackingText}>Currently Working: {formatTime(timer)}</Text>
              <View style={styles.clockedInContainer}>
                <Text style={styles.clockedInTime}>
                  Clocked in at: {clockInTime ? formatDate(clockInTime) : ''}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.clockButtonContainer}>
            <Pressable
              disabled={clockLoading}
              style={[styles.clockButton, { backgroundColor: isClockedIn ? '#ef4444' : '#3b82f6', opacity: clockLoading ? 0.7 : 1 }]}
              onPress={handleClockButtonPress}
            >
              <Text style={styles.clockButtonText}>
                {clockLoading ? 'Processing...' : (isClockedIn ? 'Clock Out' : 'Clock In')}
              </Text>
            </Pressable>
          </View>

          <View style={styles.actionButtonsRow}>
            {/* Generate Report Button */}
            <View style={styles.actionCard}>
              <FontAwesome5 name="file-alt" size={18} color="#4b5563" style={styles.actionIcon} />
              <Text style={styles.actionTitle} numberOfLines={1}>View Reports</Text>
              <Text style={styles.actionDescription} numberOfLines={2}>Generate time reports</Text>
              <Button
                 onPress={() => router.push('/(tabs)/userReports')}
                title='View'
                color={Colors.light.buttonPrimary}
                width="100%"
              />
            </View>

            {/* Manual Entry Button */}
            <View style={styles.actionCard}>
              <FontAwesome5 name="calendar-alt" size={18} color="#4b5563" style={styles.actionIcon} />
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
        userId={userId} shiftId={''}      />
      
      <ClockOutModal
        visible={isClockOutModalVisible}
        onClose={() => setIsClockOutModalVisible(false)}
        onConfirm={handleConfirmClockOut}
        taskId={selectedTask}
        setTaskId={setSelectedTask}
        description={description}
        setDescription={setDescription}
        availableTasks={taskOptions} 
        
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
  progressTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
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
  clockedInContainer: {
    marginBottom: 16,
  },
  clockedInTime: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6b7280',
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
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  navButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
});

export default UserHomeScreen;
