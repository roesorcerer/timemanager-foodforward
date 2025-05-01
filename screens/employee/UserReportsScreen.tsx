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
  ScrollView
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { auth } from '../../config/firebase';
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
  const userId = auth.currentUser?.uid ?? '';
  const { userInfo, loading: userLoading } = useUserInfo(userId);
  const { userEntries, loading: entriesLoading, refresh } = useTimeManagement(userId);
  const { tasks, loading: tasksLoading, refreshTasks } = useTaskList();

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d;
  });
  const [endDate, setEndDate] = useState(new Date());

  // which day is "selected" (for highlight)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedWeekStart, setSelectedWeekStart] = useState<Date>(new Date());
  const [selectedWeekEnd, setSelectedWeekEnd] = useState<Date>(new Date());

  // colors for piechart
  const TASK_COLORS: string[] = [
    '#f97316', '#dc2626', '#6b7280', '#3b82f6', '#10b981', '#eab308', '#a855f7', '#ef4444'
  ];

  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<TimeEntry | null>(null);
  const [showStartCalendar, setShowStartCalendar] = useState(false);
  const [showEndCalendar, setShowEndCalendar] = useState(false);

  const formatDate = (date: Date) => format(date, 'PPP'); // e.g., Apr 30, 2025
  const toISOStringDate = (date: Date) => date.toISOString().split('T')[0];

  // Filter entries based on date range
  const filteredEntries = useMemo(() => {
    // First, ensure all entries have the required fields
    const processedEntries = userEntries.map(entry => ({
      ...entry,
      isClockedIn: entry.clockOut ? 0 : 1,
      clockOut: entry.clockOut || null,
      duration: entry.duration || (entry.clockIn && entry.clockOut ? 
        Math.floor((new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime()) / 1000) : 0)
    }));

    // Then filter by date range
    return processedEntries.filter(entry => {
      const entryDate = new Date(entry.clockIn);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }, [userEntries, startDate, endDate]);

  // Calculate total hours for the filtered entries
  const totalHours = useMemo(() => {
    return filteredEntries.reduce((total, entry) => {
      if (entry.duration) {
        return total + (entry.duration / 3600); // Convert seconds to hours
      }
      return total;
    }, 0);
  }, [filteredEntries]);

  // Refresh entries when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [])
  );

  // Calculate task breakdown for pie chart with task names
  const taskBreakdown = useMemo(() => {
    return Object.entries(
      filteredEntries.reduce((acc, e) => {
        const task = tasks.find(t => t.id === e.taskId);
        const taskName = task ? task.name : 'Unknown Task';
        const hours = e.duration ? e.duration / 3600 : 0; // Convert seconds to hours
        acc[taskName] = (acc[taskName] || 0) + hours;
        return acc;
      }, {} as Record<string, number>)
    ).map(([key, value], index) => ({
      value,
      color: `hsl(${index * 137.5}, 70%, 50%)`,
      key,
    }));
  }, [filteredEntries, tasks]);

  // Update week start/end when selected date changes
  useEffect(() => {
    setSelectedWeekStart(startOfWeek(selectedDate, { weekStartsOn: 0 }));
    setSelectedWeekEnd(endOfWeek(selectedDate, { weekStartsOn: 0 }));
  }, [selectedDate]);

  // WEEK HEADER text
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 }); // Sunday
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 0 });
  
  const weekHeader = `Week of: ${format(weekStart, 'MMMM do')} to ${format(weekEnd, 'MMMM do')}`;
  

  function getStartOfThisWeek(date = new Date()) {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay() + 1);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  
  function getEndOfThisWeek(date = new Date()) {
    const end = new Date(date);
    end.setDate(end.getDate() - end.getDay() + 7);
    end.setHours(23, 59, 59, 999);
    return end;
  }
  // build array of all days in window
  const dayList = useMemo(() => {
    const days = [];
    const total = differenceInCalendarDays(endDate, startDate) + 1;
    for (let i = 0; i < total; i++) {
      days.push(addDays(startDate, i));
    }
    return days;
  }, [startDate, endDate]);

  if (userLoading || entriesLoading || tasksLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
    refresh();
  };

  const handleSaveEditModal = () => {
    setIsEditModalVisible(false);
    refresh();
  };

  const handleEditModalVisible = (item: TimeEntry) => {
    setEntryToEdit(item);
    setIsEditModalVisible(true);
  };

  const renderItem = ({ item }: { item: TimeEntry }) => {
    const clockIn = item.clockIn ? new Date(item.clockIn) : null;
    const clockOut = item.clockOut ? new Date(item.clockOut) : null;
    const task = tasks.find(t => t.id === item.taskId);
    const taskName = task ? task.name : 'No Task Selected';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>
            {clockOut ? format(clockOut, 'eeee, MMM d') : 'Ongoing Shift'}
          </Text>
          {item.approvalStatus !== 'approved' && (
            <Pressable style={styles.editButton} onPress={() => handleEditModalVisible(item)}>
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.cardText}>
          In: {clockIn ? format(clockIn, 'hh:mm a') : 'N/A'} | Out: {clockOut ? format(clockOut, 'hh:mm a') : 'N/A'}
        </Text>

        {item.duration ? (
          <Text style={styles.cardText}>Duration: {(item.duration / 3600).toFixed(2)} hrs</Text>
        ) : null}

        <Text style={styles.cardText}>Task: {taskName}</Text>

        {item.description ? (
          <Text style={styles.cardText}>Description: {item.description}</Text>
        ) : null}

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
    );
  }

  if (tasksLoading) {
    return (
      <View style={styles.loader}>
        <Text>Loading tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>FoodForward</Text>
      </View>

      {/* Date Range Selector */}
      <View style={styles.dateRangeContainer}>
        <View style={styles.dateInputContainer}>
          <Text style={styles.dateLabel}>Start Date</Text>
          <TouchableOpacity 
            style={styles.dateInput} 
            onPress={() => setShowStartCalendar(!showStartCalendar)}
          >
            <Text style={styles.dateInputText}>{formatDate(startDate)}</Text>
            <FontAwesome5 name="calendar-alt" size={16} color="#374151" />
          </TouchableOpacity>
          {showStartCalendar && (
            <Calendar
              onDayPress={(day: DateData) => {
                setStartDate(new Date(day.dateString + 'T00:00:00'));
                setShowStartCalendar(false);
              }}
              markedDates={{
                [toISOStringDate(startDate)]: { selected: true, selectedColor: '#3b82f6' },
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
            <Text style={styles.dateInputText}>{formatDate(endDate)}</Text>
            <FontAwesome5 name="calendar-alt" size={16} color="#374151" />
          </TouchableOpacity>
          {showEndCalendar && (
            <Calendar
              onDayPress={(day: DateData) => {
                setEndDate(new Date(day.dateString + 'T00:00:00'));
                setShowEndCalendar(false);
              }}
              markedDates={{
                [toISOStringDate(endDate)]: { selected: true, selectedColor: '#3b82f6' },
              }}
            />
          )}
        </View>
      </View>

      {/* Date Range Summary */}
      <View style={styles.dateRangeSummary}>
        <Text style={styles.dateRangeText}>
          {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}
        </Text>
        <Text style={styles.totalHoursText}>
          Total Hours: {totalHours.toFixed(1)}/{userInfo?.max_hours ?? 0} Hours
        </Text>
      </View>

      {/* Top card for report */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Time Summary</Text>
        <View style={styles.summaryContentRow}>
          {/* LEFT COLUMN: Hours + Button */}
          <View style={styles.summaryLeft}>
            <Text>Total Hours</Text>
            <Text style={styles.totalHours}>
              {totalHours.toFixed(1)}/{userInfo?.max_hours ?? 0} Hours
            </Text>
          </View>

          {/* RIGHT COLUMN: Pie Chart + Legend */}
          <View style={styles.summaryRight}>
            {taskBreakdown.length === 0 ? (
              <Text style={styles.noData}>No Task Data</Text>
            ) : (
              <>
                <PieChart
                  data={taskBreakdown}
                  donut
                  radius={80}
                  innerRadius={60}
                  showText
                  textColor="black"
                  centerLabelComponent={() => (
                    <View>
                      <Text style={styles.centerLabel}>Total Hours</Text>
                      <Text style={styles.centerValue}>
                        {taskBreakdown.reduce((sum, item) => sum + item.value, 0).toFixed(1)}
                      </Text>
                    </View>
                  )}
                />
                <View style={styles.legendContainer}>
                  {taskBreakdown.map((item) => (
                    <View key={item.key} style={styles.legendItem}>
                      <View
                        style={[styles.legendDot, { backgroundColor: item.color }]}
                      />
                      <Text style={styles.legendLabel}>{item.key}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>
        </View>
      </View>

      {/* DAILY ENTRIES */}
      <Text style={styles.sectionTitle}>Daily Entries</Text>
      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const clockIn = item.clockIn ? new Date(item.clockIn) : null;
          const clockOut = item.clockOut ? new Date(item.clockOut) : null;
          const task = tasks.find(t => t.id === item.taskId);
          const taskName = task ? task.name : 'No Task Selected';

          return (
            <View style={styles.entryCard}>
              <View style={styles.entryCardHeader}>
                <Text style={styles.entryCardHeaderText}>
                  {clockOut ? format(clockOut, 'eeee, MMM d') : 'Ongoing Shift'}
                </Text>
                {item.approvalStatus !== 'approved' && (
                  <Pressable style={styles.editButton} onPress={() => handleEditModalVisible(item)}>
                    <Text style={styles.editButtonText}>Edit</Text>
                  </Pressable>
                )}
              </View>

              <Text style={styles.entryCardText}>
                In: {clockIn ? format(clockIn, 'hh:mm a') : 'N/A'} | Out: {clockOut ? format(clockOut, 'hh:mm a') : 'N/A'}
              </Text>

              {item.duration ? (
                <Text style={styles.entryCardText}>Duration: {(item.duration / 3600).toFixed(2)} hrs</Text>
              ) : null}

              <Text style={styles.entryCardText}>Task: {taskName}</Text>

              {item.description ? (
                <Text style={styles.entryCardText}>Description: {item.description}</Text>
              ) : null}

              <Text style={styles.entryCardText}>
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
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No entries found in selected date range.</Text>
        }
      />

      {entryToEdit && (
        <EditEntryModal
          visible={isEditModalVisible}
          onClose={handleCloseEditModal}
          onSave={handleSaveEditModal}
          entry={entryToEdit}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F4A72',
    textAlign: 'center',
  },
  weekRange: {
    textAlign: 'center',
    marginBottom: 8,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  dateInputContainer: {
    flex: 1,
    marginHorizontal: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 4,
    fontWeight: '500',
  },
  dateInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  dateInputText: {
    fontSize: 14,
    color: '#111827',
  },
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  summaryContentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLeft: {
    flex: 1,
  },
  summaryRight: {
    flex: 1,
    alignItems: 'center',
  },
  totalHours: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F4A72',
  },
  pieChart: {
    width: 100,
    height: 100,
  },
  noData: {
    textAlign: 'center',
    color: '#666',
  },
  legendContainer: {
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  entryCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  entryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryCardHeaderText: {
    fontWeight: '600',
    fontSize: 16,
    color: '#1f2937',
  },
  entryCardText: {
    fontSize: 14,
    color: '#374151',
    marginTop: 4,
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
  emptyText: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
  },
  centerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F4A72',
  },
  centerValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F4A72',
  },
  dateRangeSummary: {
    paddingHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  dateRangeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  totalHoursText: {
    fontSize: 14,
    color: '#374151',
  },
});

export default UserReportsScreen;

