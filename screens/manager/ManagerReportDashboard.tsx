import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  Alert,
  Dimensions,
  Platform
} from 'react-native';
import PieChart from 'react-native-expo-pie-chart';
import { BarChart } from 'react-native-gifted-charts';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import { useUserInfo } from '../../hooks/useUserInfo';
import { Picker } from '@react-native-picker/picker';
import { User } from '../../models/User';
import { TimeEntry } from '../../models/TimeEntry';
import { useTaskList } from '../../hooks/useTasks';
import { Task } from '../../models/Task';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { API_URL } from '@/config/env';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { format } from 'date-fns';
import { Calendar, DateData } from 'react-native-calendars';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface OverviewSlice {
  key: string;
  percent: number;
  color: string;
  hours: number;
}

interface OverviewData {
  totalShifts: number;
  totalHours: number;
  approvedShifts: number;
  pendingShifts: number;
  rejectedShifts: number;
  slices: OverviewSlice[];
}

interface ChartData {
  key: string;
  count: number;
  color: string;
  severity?: string;
}

interface BarChartData {
  value: number;
  label: string;
  frontColor: string;
}

/* ───── COMPONENT ───── */
export default function TimeClockingScreen() {
  const router = useRouter();
  const { user, loading: headerUserLoading } = useHeaderUser();
  const { userInfo, loading: userLoading } = useUserInfo(user?.id || '');
  const { pendingShifts, approvedShifts, fetchUserData, loading: shiftsLoading, error: shiftsError } = useTimeManagement(user?.id || '');
  const { tasks, loading: tasksLoading } = useTaskList();
  const [shifts, setShifts] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [users, setUsers] = useState<User[]>([]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [reportDate, setReportDate] = useState(new Date());
  const [overviewData, setOverviewData] = useState<OverviewData>({
    totalShifts: 0,
    totalHours: 0,
    approvedShifts: 0,
    pendingShifts: 0,
    rejectedShifts: 0,
    slices: []
  });

  const timeRanges = ['Week', 'Month', 'Year'];
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRanges[0]);
  const [modalVisible, setModalVisible] = useState(false);

  // Add date range state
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

  const [showStartCalendar, setShowStartCalendar] = useState(false);
  const [showEndCalendar, setShowEndCalendar] = useState(false);

  // 1. Filter shifts by date range
  const filteredShifts = useMemo(() => {
    if (!shifts.length) return [];
    return shifts
      .filter(shift => {
        if (!shift.clockIn) return false;
        const entryDate = new Date(shift.clockIn);
        return entryDate >= startDate && entryDate <= endDate;
      })
      .sort((a, b) => new Date(b.clockIn).getTime() - new Date(a.clockIn).getTime());
  }, [shifts, startDate, endDate]);

  // 2. Filter approved shifts in the selected date range
  const approvedShiftsByDate = useMemo(() => {
    return filteredShifts.filter(shift => shift.approvalStatus === 'approved');
  }, [filteredShifts]);

  // 3. Filter by user if needed
  const filteredShiftsByUser = useMemo(() => {
    if (selectedUser === 'all') return filteredShifts;
    return filteredShifts.filter(shift => shift.userId === selectedUser);
  }, [filteredShifts, selectedUser]);

  // Helper function to get task name from taskId
  const getTaskName = (taskId: string | null | undefined): string => {
    if (!taskId || taskId === 'default') return 'Other';
    console.log('Looking up task name for ID:', taskId);
    console.log('Available tasks:', tasks);
    const task = tasks.find(t => t.id === taskId);
    const taskName = task?.name || 'Other';
    console.log('Found task name:', taskName);
    return taskName;
  };

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        if (!user?.id) {
          console.error('No user ID available');
          setError('No user ID available');
          return;
        }
        console.log('Fetching shifts for user:', user.id);
        await fetchUserData();
        console.log('Pending shifts:', pendingShifts);
        console.log('Approved shifts:', approvedShifts);
        console.log('Tasks:', tasks);
      } catch (err) {
        console.error('Error fetching shifts:', err);
        setError('Failed to fetch shift data');
      } finally {
        setLoading(false);
      }
    };

    if (!headerUserLoading && !userLoading && !tasksLoading && user?.id) {
      console.log('Loading data for user:', user.id);
      loadData();
    }
  }, [headerUserLoading, userLoading, tasksLoading, user?.id, fetchUserData]);

  // Update shifts and calculate data when pendingShifts or approvedShifts change
  useEffect(() => {
    console.log('Effect triggered with pendingShifts:', pendingShifts, 'approvedShifts:', approvedShifts);
    if (pendingShifts.length === 0 && approvedShifts.length === 0) {
      console.log('No shifts available to process');
      return;
    }

    // Combine pending and approved shifts
    const allShifts = [...pendingShifts, ...approvedShifts];
    console.log('All shifts:', allShifts);
    setShifts(allShifts);

    // Extract unique users
    const uniqueUsers = allShifts.reduce((acc: User[], shift: TimeEntry) => {
      if (!acc.find(u => u.id === shift.userId)) {
        acc.push({ 
          id: shift.userId, 
          name: shift.userName || 'Unknown User',
          email: '',
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      return acc;
    }, []);
    console.log('Unique users:', uniqueUsers);
    setUsers(uniqueUsers);

    // Calculate task-based hours
    const taskHours: { [key: string]: number } = {};
    let totalHours = 0;
    let approvedCount = 0;
    let pendingCount = 0;
    let rejectedCount = 0;

    console.log('Processing shifts for task hours...');
    console.log('Selected user:', selectedUser);
    console.log('Available tasks:', tasks);
    
    filteredShifts.forEach((shift: TimeEntry) => {
      // Get task name using the task ID
      const taskName = getTaskName(shift.taskId);
      const taskId = shift.taskId || 'unknown';
      
      // Calculate duration from clockIn and clockOut if duration is not available
      let hours = 0;
      if (shift.duration) {
        hours = shift.duration / 3600; // Convert seconds to hours
      } else if (shift.clockIn && shift.clockOut) {
        const start = new Date(shift.clockIn).getTime();
        const end = new Date(shift.clockOut).getTime();
        hours = (end - start) / (1000 * 60 * 60); // Convert milliseconds to hours
      }

      // Initialize task hours if not already present
      if (!taskHours[taskName]) {
        taskHours[taskName] = 0;
      }
      
      // Add hours to the task
      taskHours[taskName] += hours;
      totalHours += hours;

      console.log(`Shift ${shift.id}:`, {
        taskName,
        taskId,
        hours,
        status: shift.approvalStatus,
        duration: shift.duration,
        clockIn: shift.clockIn,
        clockOut: shift.clockOut,
        userId: shift.userId,
        userName: shift.userName
      });

      // Track status counts
      if (shift.approvalStatus === 'approved') {
        approvedCount++;
      } else if (shift.approvalStatus === 'pending') {
        pendingCount++;
      } else if (shift.approvalStatus === 'rejected') {
        rejectedCount++;
      }
    });

    console.log('Task hours calculation results:', {
      taskHours,
      totalHours,
      approvedCount,
      pendingCount,
      rejectedCount
    });

    // Calculate percentages for pie chart
    const slices = Object.entries(taskHours)
      .filter(([_, value]) => value > 0)
      .map(([key, value]) => ({
        key,
        percent: Math.round((value / totalHours) * 100) || 0,
        hours: value,
        color: getColorForTask(key)
      }));

    console.log('Final slices for charts:', slices);

    setOverviewData({
      totalShifts: filteredShifts.length,
      totalHours,
      approvedShifts: approvedCount,
      pendingShifts: pendingCount,
      rejectedShifts: rejectedCount,
      slices: slices.length > 0 ? slices : [{ key: 'No Data', percent: 100, hours: 0, color: '#E0E0E0' }]
    });
  }, [pendingShifts, approvedShifts, tasks, selectedUser]);

  // Helper function to get colors for tasks
  const getColorForTask = (task: string): string => {
    const colors: { [key: string]: string } = {
      'Cooking': '#4CAF50',
      'Dishes': '#FFC107',
      'Delivery': '#03A9F4',
      'Cleaning': '#9C27B0',
      'Unknown Task': '#FF5722'
    };
    return colors[task] || '#607D8B';
  };

  // Convert for PieChart
  const pieChartData: ChartData[] = overviewData.slices.map(slice => ({
    key: slice.key,
    count: slice.percent,
    color: slice.color,
    severity: 'normal'
  }));

  // Convert for BarChart
  const barChartData: BarChartData[] = overviewData.slices.map(slice => ({
    value: slice.percent,
    label: slice.key,
    frontColor: slice.color,
  }));

  // Calculate total hours
  const totalHours = useMemo(() => {
    return filteredShifts.reduce((total, shift) => {
      return total + (shift.duration ? shift.duration / 3600 : 0);
    }, 0);
  }, [filteredShifts]);

  // Update the navigation in the shift card
  const handleReviewPress = (shiftId: number) => {
    router.push({
      pathname: '/pendingShifts',
      params: { shiftId: shiftId.toString() }
    });
  };

  function handleGenerateReport() {
    setShowReportModal(false);
    (async () => {
      try {
        // Get the selected user's data
        const selectedUserData = selectedUser === 'all' 
          ? filteredShifts 
          : filteredShifts.filter(shift => shift.userId === selectedUser);

        if (!selectedUserData.length) {
          Alert.alert('No Data', 'No time entries found for the selected period.');
          return;
        }

        // Get user name for the filename
        const userName = selectedUser === 'all' 
          ? 'All_Employees' 
          : users.find(u => u.id === selectedUser)?.name || 'Employee';

        // Build the CSV
        let csv = `Time Report - ${format(startDate, 'MMM d, yyyy')} to ${format(endDate, 'MMM d, yyyy')}` + '\n';
        csv += `Employee: ${userName}\n\n`;
        csv += `Name,Date,Clock In,Clock Out,Hours,Task,Status,Description\n`;

        selectedUserData.forEach(shift => {
          const name = shift.userName || '';
          const date = format(new Date(shift.clockIn), 'MM/dd/yyyy');
          const clockIn = format(new Date(shift.clockIn), 'hh:mm a');
          const clockOut = shift.clockOut ? format(new Date(shift.clockOut), 'hh:mm a') : 'Ongoing';
          const hours = shift.duration ? (shift.duration / 3600).toFixed(2) : '0.00';
          const task = getTaskName(shift.taskId);
          const status = shift.approvalStatus || 'pending';
          const description = shift.description || '';
          csv += `${name},${date},${clockIn},${clockOut},${hours},${task},${status},"${description}"\n`;
        });

        // Add summary
        csv += `\nSummary\n`;
        csv += `Total Hours: ${totalHours.toFixed(2)}\n`;
        csv += `Total Shifts: ${selectedUserData.length}\n`;
        csv += `Approved Shifts: ${selectedUserData.filter(s => s.approvalStatus === 'approved').length}\n`;
        csv += `Pending Shifts: ${selectedUserData.filter(s => s.approvalStatus === 'pending').length}\n`;
        csv += `Rejected Shifts: ${selectedUserData.filter(s => s.approvalStatus === 'rejected').length}\n`;

        // Handle file download based on platform
        if (Platform.OS === 'web') {
          // Web platform handling
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `${userName.replace(/[^a-z0-9]/gi, '_')}_TimeReport_${format(new Date(), 'yyyyMMdd')}.csv`);
          document.body.appendChild(link);
          link.click();
          link.parentNode?.removeChild(link);
          window.URL.revokeObjectURL(url);
        } else {
          // Native platform handling
          const filename = `${userName.replace(/[^a-z0-9]/gi, '_')}_TimeReport_${format(new Date(), 'yyyyMMdd')}.csv`;
          const fileUri = FileSystem.documentDirectory + filename;
          await FileSystem.writeAsStringAsync(
            fileUri,
            csv,
            { encoding: FileSystem.EncodingType.UTF8 }
          );
          // Check if sharing is available
          const isAvailable = await Sharing.isAvailableAsync();
          if (!isAvailable) {
            Alert.alert('Error', 'Sharing is not available on this device');
            return;
          }
          // Share the file
          await Sharing.shareAsync(fileUri, {
            mimeType: 'text/csv',
            dialogTitle: 'Download Time Report',
            UTI: 'public.comma-separated-values-text'
          });
        }
      } catch (err) {
        console.error('Report generation error:', err);
        Alert.alert('Error', 'Failed to generate report. Please try again.');
      }
    })();
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!userInfo) {
    return (
      <View style={styles.container}>
        <Text>No user data available</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flexColumn}>
        {/* Header */}
        <View style={styles.staticHeader}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Employee Statistics</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedUser}
                onValueChange={(value) => setSelectedUser(value)}
                style={styles.picker}
              >
                <Picker.Item label="All Employees" value="all" />
                {users.map(user => (
                  <Picker.Item key={user.id} label={user.name} value={user.id} />
                ))}
              </Picker>
            </View>
          </View>
          <Text style={styles.selectedEmployeeText}>
            {selectedUser === 'all' ? 'All Employees Overview' : `${users.find(u => u.id === selectedUser)?.name}'s Overview`}
          </Text>
        </View>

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

        <Text style={styles.dateRangeText}>
          {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}
        </Text>

        {/* Total Hours Display */}
        <View style={styles.totalHoursContainer}>
          <Text style={styles.totalHoursLabel}>Total Hours: </Text>
          <Text style={styles.totalHoursValue}>{totalHours.toFixed(1)} Hours</Text>
        </View>

        {/* Scroll Content */}
        <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingHorizontal: 16 }}>
          {/* Combined Charts Card */}
          <View style={styles.chartsCard}>
            <Text style={styles.chartsTitle}>Task Distribution</Text>
            <View style={styles.chartsContainer}>
              {/* Left side - Pie Chart */}
              <View style={styles.pieChartSection}>
                {filteredShifts.length > 0 ? (
                  <PieChart 
                    data={overviewData.slices.map(slice => ({
                      key: slice.key,
                      count: slice.percent,
                      color: slice.color,
                      severity: 'normal'
                    }))} 
                    length={120}
                    rotation={0}
                    zeroTotalCircleColor="#E0E0E0"
                    containerProps={{}}
                    svgProps={{}}
                    gProps={{}}
                    circleProps={{}}
                  />
                ) : (
                  <View style={styles.emptyChartContainer}>
                    <Text style={styles.chartPlaceholder}>No data available</Text>
                  </View>
                )}
              </View>

              {/* Right side - Bar Chart */}
              <View style={styles.barChartSection}>
                {filteredShifts.length > 0 ? (
                  <BarChart
                    data={overviewData.slices.map(slice => ({
                      value: slice.hours,
                      label: slice.key,
                      frontColor: slice.color,
                    }))}
                    height={120}
                    barWidth={30}
                    spacing={8}
                    initialSpacing={8}
                    yAxisThickness={0}
                    xAxisThickness={0}
                    width={150}
                    maxValue={Math.ceil(Math.max(...overviewData.slices.map(s => s.hours)))}
                    yAxisLabelTexts={overviewData.slices.map(s => s.hours.toFixed(1))}
                  />
                ) : (
                  <View style={styles.emptyChartContainer}>
                    <Text style={styles.chartPlaceholder}>No data available</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Legend */}
            {filteredShifts.length > 0 ? (
              <View style={styles.legendContainer}>
                {overviewData.slices.map(slice => (
                  <View key={slice.key} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: slice.color }]} />
                    <Text style={styles.legendText}>
                      {slice.key} – {slice.hours.toFixed(1)} hrs ({slice.percent}%)
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.legendContainer}>
                <Text style={styles.chartPlaceholder}>No task data available for selected date range</Text>
              </View>
            )}
          </View>

          {/* Recent Shifts */}
          <Text style={styles.sectionHeader}>Recent Shifts</Text>
          {filteredShiftsByUser.length === 0 ? (
            <Text style={styles.noShiftsText}>No shifts found in selected date range</Text>
          ) : (
            filteredShiftsByUser.map(shift => (
              <View key={shift.id} style={styles.shiftCard}>
                <View style={styles.shiftHeader}>
                  <Text style={styles.shiftEmployee}>{shift.userName}</Text>
                  <View style={styles.shiftActions}>
                    <Text style={[
                      styles.approvalStatus,
                      { backgroundColor: shift.approvalStatus === 'approved' ? '#4CAF50' : '#F44336' }
                    ]}>
                      {shift.approvalStatus}
                    </Text>
                    {shift.approvalStatus === 'pending' && (
                      <TouchableOpacity
                        style={styles.reviewButton}
                        onPress={() => handleReviewPress(shift.id)}
                      >
                        <Text style={styles.reviewButtonText}>Review</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                <View style={styles.shiftDetails}>
                  <Text style={styles.shiftTime}>
                    {format(new Date(shift.clockIn), 'MMM d, yyyy')}
                  </Text>
                  <Text style={styles.shiftTime}>
                    {format(new Date(shift.clockIn), 'hh:mm a')} - {shift.clockOut ? format(new Date(shift.clockOut), 'hh:mm a') : 'Ongoing'}
                  </Text>
                  <Text style={styles.shiftHours}>
                    Hours: {shift.duration ? (shift.duration / 3600).toFixed(2) : '0.00'}
                  </Text>
                  <Text style={styles.shiftTask}>
                    Task: {tasks.find(t => t.id === shift.taskId)?.name || 'Unknown Task'}
                  </Text>
                  {shift.description && (
                    <Text style={styles.shiftDescription}>{shift.description}</Text>
                  )}
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* Generate Reports Bar */}
        <TouchableOpacity
          style={styles.generateReportsContainer}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.generateReportsText}>Generate Reports</Text>
        </TouchableOpacity>
      </View>

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Generate Report</Text>
            <Pressable style={styles.primaryButton} onPress={handleGenerateReport}>
              <Text style={styles.primaryButtonText}>Generate Report</Text>
            </Pressable>
            <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ───── STYLES ───── */
const SHIFT_CARD_COLOR = '#E8F4F8';
const GENERATE_COLOR  = '#FFF4CC';

const styles = StyleSheet.create({
  // Layout
  container: { 
    flex: 1, 
    backgroundColor: '#eef3f9',
    paddingHorizontal: 16,
  },
  flexColumn: { 
    flex: 1,
    paddingTop: 16,
  },
  errorText: { 
    color: 'red', 
    textAlign: 'center', 
    marginTop: 20, 
    fontSize: 16 
  },

  // Header
  staticHeader: { 
    marginBottom: 24 
  },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: 8
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: '600', 
    color: '#1f2937' 
  },
  selectedEmployeeText: { 
    fontSize: 14, 
    color: '#6b7280' 
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    width: 200,
  },
  picker: {
    height: 40,
    width: '100%',
  },

  // Scroll Area
  scrollArea: { flex: 1 },

  // Weekly Hours & Pie
  weeklyHoursContainer: { 
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  weeklyHoursTextContainer: { flex: 1, marginRight: 8 },
  weeklyHoursTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937',
    marginBottom: 4 
  },
  weeklyHoursSubText: { 
    fontSize: 13, 
    color: '#6b7280',
    marginBottom: 12 
  },
  weeklyHoursChartContainer: { alignItems: 'center', justifyContent: 'center' },

  // Legend
  legendItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 4 
  },
  legendColor: { 
    width: 12, 
    height: 12, 
    borderRadius: 2, 
    marginRight: 6 
  },
  legendText: { 
    fontSize: 13,
    color: '#6b7280'
  },

  // Task Breakdown & Bar
  taskBreakdownContainer: { 
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  taskBreakdownTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937',
    marginBottom: 12 
  },
  taskBreakdownChartContainer: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    height: 200 
  },

  // Placeholders
  chartPlaceholder: { 
    fontSize: 14, 
    fontStyle: 'italic', 
    color: '#6b7280' 
  },

  // Recent Shifts
  sectionHeader: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937',
    marginBottom: 12 
  },
  shiftCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shiftEmployee: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  approvalStatus: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  shiftDetails: {
    gap: 4,
  },
  shiftTime: {
    fontSize: 14,
    color: '#4b5563',
  },
  shiftHours: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  shiftTask: {
    fontSize: 14,
    color: '#4b5563',
  },
  shiftDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },

  // Generate Reports
  generateReportsContainer: { 
    backgroundColor: '#fff4cc',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  generateReportsText: { 
    textAlign: 'center', 
    fontSize: 16, 
    fontWeight: '600',
    color: '#1f2937'
  },

  // Modal
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContent: { 
    width: '85%', 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#1f2937',
    marginBottom: 12, 
    textAlign: 'center' 
  },
  primaryButton: { 
    marginTop: 16, 
    backgroundColor: '#2196F3', 
    borderRadius: 6, 
    paddingVertical: 12 
  },
  primaryButtonText: { 
    color: '#fff', 
    textAlign: 'center', 
    fontWeight: '600' 
  },
  closeButton: { 
    marginTop: 8, 
    borderRadius: 6, 
    paddingVertical: 10, 
    borderWidth: 1, 
    borderColor: '#e5e7eb' 
  },
  closeButtonText: { 
    textAlign: 'center', 
    fontWeight: '600', 
    color: '#1f2937' 
  },

  // Add new styles for date range
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 16,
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
  noShiftsText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 20,
  },

  chartsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  chartsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pieChartSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barChartSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    color: '#6b7280',
  },
  chartPlaceholder: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#6b7280',
    textAlign: 'center',
  },
  emptyChartContainer: {
    height: 120,
    width: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shiftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  reviewButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});