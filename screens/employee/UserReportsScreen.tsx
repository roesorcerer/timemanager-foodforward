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
  const userId = user?.id;
  
  // Don't render content if no user
  if (!userId || userLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading...</Text>
      </View>
    );
  }

  const { userInfo, loading: userInfoLoading } = useUserInfo(userId);
  const { userEntries, loading: entriesLoading, refresh } = useTimeManagement(userId);
  const { tasks, loading: tasksLoading, refreshTasks } = useTaskList();
  const maxWeeklyHours = userInfo?.max_hours ?? 10;

  // Add debug logging for auth and data
  useEffect(() => {
    console.log('Auth and Data State:', {
      userId,
      userInfo,
      userEntries: userEntries?.length,
      loading: {
        user: userInfoLoading,
        entries: entriesLoading,
        tasks: tasksLoading
      }
    });
  }, [userId, userInfo, userEntries, userInfoLoading, entriesLoading, tasksLoading]);

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setFullYear(2025); // Set to 2024 since entries are from 2024
    d.setMonth(4); // April (0-based)
    d.setDate(1); // Start of April
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    d.setFullYear(currentYear); // Set to 2024 since entries are from 2024
    d.setMonth(currentMonth); // April
    d.setDate(30); // End of April
    d.setHours(23, 59, 59, 999);
    return d;
  });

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
    if (!userId) {
      console.log('No user ID available for filtering');
      return [];
    }

    console.log('Filtering entries:', {
      userEntries: userEntries?.length,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      sampleEntry: userEntries?.[0],
      userId: userId
    });
    
    if (!userEntries) {
      console.log('No user entries available');
      return [];
    }
    
    const filtered = userEntries.filter(entry => {
      if (!entry.clockIn) {
        console.log('Entry missing clockIn:', entry);
        return false;
      }
      
      const entryDate = new Date(entry.clockIn);
      const isInRange = entryDate >= startDate && entryDate <= endDate;
      
      if (!isInRange) {
        console.log('Entry outside range:', {
          entryDate: entryDate.toISOString(),
          clockIn: entry.clockIn,
          id: entry.id,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          userId: entry.userId
        });
      }
      return isInRange;
    }).sort((a, b) => new Date(b.clockIn).getTime() - new Date(a.clockIn).getTime());
    
    console.log('Filtered entries:', {
      count: filtered.length,
      sample: filtered[0],
      allEntries: filtered
    });
    return filtered;
  }, [userEntries, startDate, endDate, userId]);

  // Calculate total hours for the filtered entries
  const totalHours = useMemo(() => {
    return filteredEntries.reduce((total, entry) => {
      if (entry.duration) {
        return total + (entry.duration / 3600); // Convert seconds to hours
      }
      return total;
    }, 0);
  }, [filteredEntries]);

  // Calculate task breakdown for pie chart with task names
  const taskBreakdown = useMemo(() => {
    if (!filteredEntries.length || !tasks.length) return [];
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

  // Fetch tasks only once when component mounts
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        await refreshTasks();
      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };

    fetchTasks();
  }, []); // Empty dependency array to run only once on mount

  // Refresh entries when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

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

  if (userInfoLoading || entriesLoading || tasksLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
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
      <Text style={styles.headerTitle}>FoodForward</Text>
      
      {/* Date Range Selection */}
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

      {/* Date Range Display */}
      <Text style={styles.dateRangeText}>
        {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}
      </Text>

      {/* Total Hours */}
      <View style={styles.totalHoursContainer}>
        <Text style={styles.totalHoursLabel}>Total Hours: </Text>
        <Text style={styles.totalHoursValue}>{totalHours.toFixed(1)}/{maxWeeklyHours} Hours</Text>
      </View>

      {/* Time Summary */}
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
              {taskBreakdown.map((task, index) => (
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

      {/* Daily Entries */}
      <Text style={styles.sectionTitle}>Daily Entries</Text>
      {(() => {
        console.log('Rendering entries section:', {
          filteredEntriesLength: filteredEntries.length,
          hasEntries: filteredEntries.length > 0,
          sampleEntry: filteredEntries[0],
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        });
        return null;
      })()}
      {filteredEntries.length === 0 ? (
        <Text style={styles.noEntriesText}>No entries found in selected date range.</Text>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            data={filteredEntries}
            renderItem={({ item }) => {
              console.log('Rendering entry:', {
                id: item.id,
                clockIn: item.clockIn,
                clockOut: item.clockOut,
                taskId: item.taskId,
                approvalStatus: item.approvalStatus
              });
              return renderItem({ item });
            }}
            keyExtractor={(item) => item.id.toString()}
            style={styles.entriesList}
          />
        </View>
      )}

      {/* Edit Modal */}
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
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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

