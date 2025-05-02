// app/(tabs)/userReports.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { useUserInfo } from '../../hooks/useUserInfo';
import { format, startOfWeek, endOfWeek, differenceInCalendarDays, addDays } from 'date-fns';
import DateInput from '../../components/DateInput';
import { TimeEntry } from '../../models/TimeEntry';
import EditEntryModal from './UserEditEntryModal';
import { FontAwesome5 } from '@expo/vector-icons';
import { Calendar, DateData } from 'react-native-calendars';
import { PieChart } from 'react-native-gifted-charts';
import { Ionicons } from '@expo/vector-icons';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import { useTaskList } from '../../hooks/useTasks';
import { Task } from '../../models/Task';

const UserReportsScreen = () => {
  const router = useRouter();
  const { user, loading: userLoading } = useHeaderUser();
  const userId = user?.id || '';
  const { userInfo, loading: userInfoLoading } = useUserInfo(userId);
  const { userEntries, loading: entriesLoading, refresh } = useTimeManagement(userId);
  const { tasks, loading: tasksLoading, refreshTasks } = useTaskList();
  const maxWeeklyHours = userInfo?.max_hours ?? 10;

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setFullYear(2025);
    d.setMonth(4);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });
  
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setFullYear(2025);
    d.setMonth(4);
    d.setDate(30);
    d.setHours(23, 59, 59, 999);
    return d;
  });

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedWeekStart, setSelectedWeekStart] = useState<Date>(new Date());
  const [selectedWeekEnd, setSelectedWeekEnd] = useState<Date>(new Date());
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<TimeEntry | null>(null);
  const [showStartCalendar, setShowStartCalendar] = useState(false);
  const [showEndCalendar, setShowEndCalendar] = useState(false);

  useEffect(() => {
    console.log('Auth and Data State:', {
      userId,
      userInfo,
      userEntries: userEntries?.length,
      loading: {
        user: userLoading,
        userInfo: userInfoLoading,
        entries: entriesLoading,
        tasks: tasksLoading
      }
    });
  }, [userId, userInfo, userEntries, userLoading, userInfoLoading, entriesLoading, tasksLoading]);

  useEffect(() => {
    setSelectedWeekStart(startOfWeek(selectedDate, { weekStartsOn: 0 }));
    setSelectedWeekEnd(endOfWeek(selectedDate, { weekStartsOn: 0 }));
  }, [selectedDate]);

  useEffect(() => {
    if (userId) {
      refreshTasks();
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        refresh();
      }
    }, [userId, refresh])
  );

  const filteredEntries = useMemo(() => {
    if (!userId || !userEntries) return [];

    return userEntries
      .filter(entry => {
        if (!entry.clockIn) return false;
        const entryDate = new Date(entry.clockIn);
        return entryDate >= startDate && entryDate <= endDate;
      })
      .sort((a, b) => new Date(b.clockIn).getTime() - new Date(a.clockIn).getTime());
  }, [userEntries, startDate, endDate, userId]);

  const totalHours = useMemo(() => {
    return filteredEntries.reduce((total, entry) => {
      return total + (entry.duration ? entry.duration / 3600 : 0);
    }, 0);
  }, [filteredEntries]);

  const taskBreakdown = useMemo(() => {
    if (!filteredEntries.length || !tasks.length) return [];
    return Object.entries(
      filteredEntries.reduce((acc, e) => {
        const task = tasks.find(t => t.id === e.taskId);
        const taskName = task ? task.name : 'Unknown Task';
        const hours = e.duration ? e.duration / 3600 : 0;
        acc[taskName] = (acc[taskName] || 0) + hours;
        return acc;
      }, {} as Record<string, number>)
    ).map(([key, value], index) => ({
      value,
      color: `hsl(${index * 137.5}, 70%, 50%)`,
      key,
    }));
  }, [filteredEntries, tasks]);

  const handleCloseEditModal = useCallback(() => {
    setIsEditModalVisible(false);
    refresh();
  }, [refresh]);

  const handleSaveEditModal = useCallback(() => {
    setIsEditModalVisible(false);
    refresh();
  }, [refresh]);

  const handleEditModalVisible = useCallback((item: TimeEntry) => {
    setEntryToEdit(item);
    setIsEditModalVisible(true);
  }, []);

  const isLoading = userLoading || userInfoLoading || entriesLoading || tasksLoading || !userId;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>FoodForward</Text>
      
      <View style={styles.dateRangeContainer}>
        <View style={styles.dateInputContainer}>
          <Text style={styles.dateLabel}>Start Date</Text>
          <TouchableOpacity 
            style={styles.dateInput} 
            onPress={() => setShowStartCalendar(!showStartCalendar)}
          >
            <Text style={styles.dateInputText}>{format(startDate, 'MMM d, yyyy')}</Text>
            <FontAwesome5 name="calendar-alt" size={16} color="#374151" />
          </TouchableOpacity>
          {showStartCalendar && (
            <Calendar
              onDayPress={(day: DateData) => {
                setStartDate(new Date(day.dateString + 'T00:00:00'));
                setShowStartCalendar(false);
              }}
              markedDates={{
                [startDate.toISOString().split('T')[0]]: { selected: true, selectedColor: '#3b82f6' },
              }}
            />
          )}
        </View>

        <View style={styles.dateInputContainer}>
          <Text style={styles.dateLabel}>End Date</Text>
          <TouchableOpacity 
            style={styles.dateInput} 
            onPress={() => setShowEndCalendar(!showEndCalendar)}
          >
            <Text style={styles.dateInputText}>{format(endDate, 'MMM d, yyyy')}</Text>
            <FontAwesome5 name="calendar-alt" size={16} color="#374151" />
          </TouchableOpacity>
          {showEndCalendar && (
            <Calendar
              onDayPress={(day: DateData) => {
                setEndDate(new Date(day.dateString + 'T00:00:00'));
                setShowEndCalendar(false);
              }}
              markedDates={{
                [endDate.toISOString().split('T')[0]]: { selected: true, selectedColor: '#3b82f6' },
              }}
            />
          )}
        </View>
      </View>

      <Text style={styles.dateRangeText}>
        {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}
      </Text>

      <View style={styles.totalHoursContainer}>
        <Text style={styles.totalHoursLabel}>Total Hours: </Text>
        <Text style={styles.totalHoursValue}>{totalHours.toFixed(1)}/{maxWeeklyHours} Hours</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Time Summary</Text>
        <Text style={styles.summaryText}>Total Hours: {totalHours.toFixed(1)} Hours</Text>
        {taskBreakdown.length > 0 && (
          <>
            <View style={styles.pieChartContainer}>
              <PieChart
                data={taskBreakdown}
                donut
                showGradient
                sectionAutoFocus
                radius={45}
                innerRadius={30}
                innerCircleColor={'#f3f4f6'}
                centerLabelComponent={() => (
                  <View style={styles.pieChartCenterLabel}>
                    <Text style={styles.pieChartCenterText}>{totalHours.toFixed(1)}h</Text>
                    <Text style={styles.pieChartCenterSubtext}>Total</Text>
                  </View>
                )}
              />
            </View>
            <View style={styles.taskBreakdown}>
              {taskBreakdown.map((task) => (
                <View key={task.key} style={styles.taskRow}>
                  <View style={[styles.taskColor, { backgroundColor: task.color }]} />
                  <Text style={styles.taskName}>{task.key}</Text>
                  <Text style={styles.taskHours}>{task.value.toFixed(1)}h</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>

      <Text style={styles.sectionTitle}>Daily Entries</Text>
      {filteredEntries.length === 0 ? (
        <Text style={styles.noEntriesText}>No entries found in selected date range.</Text>
      ) : (
        <FlatList
          data={filteredEntries}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardHeaderText}>
                  {item.clockOut ? format(new Date(item.clockOut), 'eeee, MMM d') : 'Ongoing Shift'}
                </Text>
                {item.approvalStatus !== 'approved' && (
                  <Pressable style={styles.editButton} onPress={() => handleEditModalVisible(item)}>
                    <Text style={styles.editButtonText}>Edit</Text>
                  </Pressable>
                )}
              </View>

              <Text style={styles.cardText}>
                In: {item.clockIn ? format(new Date(item.clockIn), 'hh:mm a') : 'N/A'} | 
                Out: {item.clockOut ? format(new Date(item.clockOut), 'hh:mm a') : 'N/A'}
              </Text>

              {item.duration && (
                <Text style={styles.cardText}>Duration: {(item.duration / 3600).toFixed(2)} hrs</Text>
              )}

              <Text style={styles.cardText}>
                Task: {tasks.find(t => t.id === item.taskId)?.name || 'Unknown Task'}
              </Text>

              {item.description && (
                <Text style={styles.cardText}>Description: {item.description}</Text>
              )}

              <Text style={styles.cardText}>
                Status:{' '}
                <Text style={
                  item.approvalStatus === 'approved' ? styles.approved :
                  item.approvalStatus === 'rejected' ? styles.rejected :
                  styles.pending
                }>
                  {item.approvalStatus}
                </Text>
              </Text>
            </View>
          )}
          keyExtractor={(item) => item.id.toString()}
          style={styles.entriesList}
        />
      )}

      {entryToEdit && (
        <EditEntryModal
          visible={isEditModalVisible}
          entry={entryToEdit}
          onClose={handleCloseEditModal}
          onSave={handleSaveEditModal}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f3f4f6',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateInputContainer: {
    flex: 1,
    marginHorizontal: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 4,
  },
  dateRangeText: {
    fontSize: 16,
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 16,
  },
  totalHoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  totalHoursLabel: {
    fontSize: 18,
    color: '#4b5563',
  },
  totalHoursValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 8,
  },
  taskBreakdown: {
    marginTop: 12,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  taskName: {
    flex: 1,
    fontSize: 14,
    color: '#4b5563',
  },
  taskHours: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  noEntriesText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 16,
    marginTop: 20,
  },
  entriesList: {
    flex: 1,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#4b5563',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardHeaderText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  editButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  approved: {
    color: '#16a34a',
    fontWeight: '600',
  },
  rejected: {
    color: '#dc2626',
    fontWeight: '600',
  },
  pending: {
    color: '#6b7280',
    fontWeight: '600',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 8,
  },
  dateInputText: {
    fontSize: 14,
    color: '#374151',
    marginRight: 8,
  },
  pieChartContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  pieChartCenterLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieChartCenterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  pieChartCenterSubtext: {
    fontSize: 10,
    color: '#6b7280',
  },
});

export default UserReportsScreen;

