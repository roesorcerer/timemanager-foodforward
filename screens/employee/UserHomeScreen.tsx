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
import { Task } from '../../models/Task';
import { API_URL } from '@/config/env';
import { useHeaderUser } from '../../context/HeaderUserContext';// should probable be just user context... 
import { TimeEntry } from '../../models/TimeEntry';

const UserHomeScreen = () => {
  const currentUser = auth.currentUser;
  const userId = currentUser?.uid || '';
  const userName = currentUser?.displayName || 'User';
  const { user } = useHeaderUser();
  const maxWeeklyHours = user?.max_hours ?? 10;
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
    timer,
    weeklyHours,
    loading,
    clockIn,
    clockOut,
    clockOutWithDetails,
  } = useClockShift(userId, maxWeeklyHours);
  const [description, setDescription] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isClockOutModalVisible, setIsClockOutModalVisible] = useState(false);
  const [isAddModalVisible, setAddModalVisible]      = useState(false);
  const [isEditModalVisible, setEditModalVisible]    = useState(false);
  const [taskToEdit, setTaskToEdit]                  = useState<Task | null>(null);
  const [newTaskName, setNewTaskName]                = useState('');
  const [newTaskDesc, setNewTaskDesc]                = useState('');
  const [taskOptions, setTaskOptions] = useState<string[]>([]);
  const [approvedHours, setApprovedHours] = useState(0);
  const [pendingHours, setPendingHours] = useState(0);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSaveEntry = () => {
    setIsModalVisible(false);
  };


  const handleClockButtonPress = () => {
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
  const progressPercentage = Math.min((weeklyHours / maxWeeklyHours) * 100, 100);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch(`${API_URL}/api/tasks`);
        const data = await res.json();
        const taskNames = data.tasks.map((t: any) => t.name); 
        setTaskOptions(taskNames);
      } catch (err) {
        console.error('Failed to load tasks:', err);
      }
    };
  
    fetchTasks();
  }, []);

  useEffect(() => {
    const fetchTimeEntries = async () => {
      try {
        const response = await fetch(`${API_URL}/api/time/entries/user/${userId}`);
        const data = await response.json();
        
        // Get current week's start and end dates
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Start of week (Monday)
        startOfWeek.setHours(0, 0, 0, 0);
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        
        // Filter entries for current week
        const weekEntries = data.entries.filter((entry: TimeEntry) => {
          const entryDate = new Date(entry.clockIn);
          return entryDate >= startOfWeek && entryDate <= endOfWeek;
        });
        
        // Calculate approved and pending hours
        const approved = weekEntries
          .filter((entry: TimeEntry) => entry.approvalStatus === 'approved' && entry.duration)
          .reduce((total: number, entry: TimeEntry) => total + (entry.duration || 0) / 3600, 0);
        
        const pending = weekEntries
          .filter((entry: TimeEntry) => (entry.approvalStatus === 'pending' || entry.approvalStatus === null) && entry.duration)
          .reduce((total: number, entry: TimeEntry) => total + (entry.duration || 0) / 3600, 0);
        
        setApprovedHours(approved);
        setPendingHours(pending);
      } catch (error) {
        console.error('Error fetching time entries:', error);
      }
    };

    fetchTimeEntries();
  }, [userId]);

  const approvedPercentage = (approvedHours / (user?.max_hours ?? 10)) * 100;
  const pendingPercentage = (pendingHours / (user?.max_hours ?? 10)) * 100;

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

          <View style={styles.progressBar}>
            <View style={[styles.progressBarFill, { width: `${approvedPercentage}%`, backgroundColor: '#16a34a' }]} />
            <View style={[styles.progressBarFill, { width: `${pendingPercentage}%`, backgroundColor: '#3b82f6' }]} />
          </View>

          <View style={styles.progressTextContainer}>
            <Text style={styles.progressText}>
              <Text style={{ color: '#16a34a' }}>{approvedHours.toFixed(1)}</Text>
              <Text style={{ color: '#3b82f6' }}> + {pendingHours.toFixed(1)}</Text>
              /{user?.max_hours ?? 10} hours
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
                {loading ? 'Processing...' : (isClockedIn ? 'Clock Out' : 'Clock In')}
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
        userId={userId} shiftId={''}
        onConfirm={handleSaveEntry}
        taskId={selectedTask}
        setTaskId={setSelectedTask} 
        description={description}
        setDescription={setDescription}
        availableTasks={taskOptions}

        
        />
      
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