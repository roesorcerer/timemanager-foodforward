import React, { useEffect, useState } from 'react';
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
  Dimensions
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
import { Shift } from '../../models/Shift';
import { useHeaderUser } from '../../context/HeaderUserContext';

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
  const { user, loading: headerUserLoading } = useHeaderUser();
  const { userInfo, loading: userLoading } = useUserInfo(user?.id || '');
  const { pendingShifts, approvedShifts, fetchUserData, loading: shiftsLoading, error: shiftsError } = useTimeManagement(user?.id || '');
  const { tasks, loading: tasksLoading } = useTaskList();
  const [shifts, setShifts] = useState<Shift[]>([]);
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
    const uniqueUsers = allShifts.reduce((acc: User[], shift: Shift) => {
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
    
    // Filter shifts based on selected user
    const filteredShifts = selectedUser === 'all' 
      ? allShifts 
      : allShifts.filter(shift => shift.userId === selectedUser);

    console.log('Filtered shifts:', filteredShifts.length);

    filteredShifts.forEach((shift: Shift) => {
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

  function handleGenerateReport() {
    setModalVisible(false);
   
    (async () => {
      try {
          // Fetch all entries for the selected user
          const res = await fetch(`https://${API_URL}/entries/user/${selectedUser}`);
          const { entries } = (await res.json()) as { entries: Shift[] };
          if (!entries.length) {
            alert('No time entries found for this user.');
            return;
          }
        
          // Build the CSV
          const userName = entries[0].userName;
          let csv = `Employee Name,${userName}\n\nDate,Duration (hours)\n`;
      
          entries.forEach(e => {
            const d = new Date(e.clockIn);
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            const yyyy = d.getFullYear();
            const dateStr = `${mm}/${dd}/${yyyy}`;
            const hours = e.duration ? (e.duration / 60).toFixed(2) : '0.00';
            csv += `${dateStr},${hours}\n`;
          });
      
          // Write CSV to a file
          const filename = `${userName.replace(/ /g, '_')}_TimeReport.csv`;
          const fileUri = FileSystem.documentDirectory + filename;
          await FileSystem.writeAsStringAsync(
            fileUri,
            csv,
            { encoding: FileSystem.EncodingType.UTF8 }
          );
      
          // Trigger share/download dialog
          await Sharing.shareAsync(fileUri, {
            mimeType: 'text/csv',
            dialogTitle: 'Download Time Report'
          });
      } catch (err) {
          console.error('Report generation error:', err);
          alert('Failed to generate report.');
      }
    })();
  }

  const calculateOverviewData = (): OverviewData => {
    const totalShifts = shifts.length;
    const totalHours = shifts.reduce((sum, shift) => sum + (shift.duration ? shift.duration / 3600 : 0), 0);
    const approvedShifts = shifts.filter(shift => shift.approvalStatus === 'approved').length;
    const pendingShifts = shifts.filter(shift => shift.approvalStatus === 'pending').length;
    const rejectedShifts = shifts.filter(shift => shift.approvalStatus === 'rejected').length;

    return {
      totalShifts,
      totalHours,
      approvedShifts,
      pendingShifts,
      rejectedShifts,
      slices: []
    };
  };

  const getPieChartData = (): ChartData[] => {
    return [
      { key: 'Approved', count: overviewData.approvedShifts, color: '#4CAF50' },
      { key: 'Pending', count: overviewData.pendingShifts, color: '#FFC107' },
      { key: 'Rejected', count: overviewData.rejectedShifts, color: '#F44336' }
    ];
  };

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

        {/* Scroll Content */}
        <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingHorizontal: 16 }}>
          {/* Weekly Hours & Pie Chart */}
          <View style={styles.weeklyHoursContainer}>
            <View style={styles.weeklyHoursTextContainer}>
              <Text style={styles.weeklyHoursSubText}>
                Task hours distribution
              </Text>
              <Text style={styles.weeklyHoursTitle}>
                Task Distribution
              </Text>

              {/* Legend */}
              {overviewData.slices.map(slice => (
                <View key={slice.key} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: slice.color }]} />
                  <Text style={styles.legendText}>
                    {slice.key} – {slice.hours.toFixed(1)} hrs ({slice.percent}%)
                  </Text>
                </View>
              ))}
            </View>

            {/* Pie Chart */}
            <View style={styles.weeklyHoursChartContainer}>
              {overviewData.slices.length > 0 && overviewData.slices[0].key !== 'No Data' ? (
                <PieChart 
                  data={overviewData.slices.map(slice => ({
                    key: slice.key,
                    count: slice.percent,
                    color: slice.color,
                    severity: 'normal'
                  }))} 
                  length={160}
                  rotation={0}
                  zeroTotalCircleColor="#E0E0E0"
                  containerProps={{}}
                  svgProps={{}}
                  gProps={{}}
                  circleProps={{}}
                />
              ) : (
                <Text style={styles.chartPlaceholder}>No data available</Text>
              )}
            </View>
          </View>

          {/* Task Breakdown & Bar Chart */}
          <View style={styles.taskBreakdownContainer}>
            <Text style={styles.taskBreakdownTitle}>Hours per Task</Text>
            <View style={styles.taskBreakdownChartContainer}>
              {overviewData.slices.length > 0 && overviewData.slices[0].key !== 'No Data' ? (
                <BarChart
                  data={overviewData.slices.map(slice => ({
                    value: slice.hours,
                    label: slice.key,
                    frontColor: slice.color,
                  }))}
                  height={200}
                  barWidth={40}
                  spacing={12}
                  initialSpacing={12}
                  yAxisThickness={0}
                  xAxisThickness={0}
                  width={300}
                  maxValue={Math.ceil(Math.max(...overviewData.slices.map(s => s.hours)))}
                  yAxisLabelTexts={overviewData.slices.map(s => s.hours.toFixed(1))}
                />
              ) : (
                <Text style={styles.chartPlaceholder}>No data available</Text>
              )}
            </View>
          </View>

          {/* Recent Shifts */}
          <Text style={styles.sectionHeader}>Recent Shifts</Text>
          {shifts
            .filter(shift => selectedUser === 'all' || shift.userId === selectedUser)
            .map(shift => (
              <View key={shift.id} style={styles.shiftCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.shiftEmployee}>{shift.userName}</Text>
                  <Text style={styles.shiftDetails}>
                    {shift.clockIn ? new Date(shift.clockIn).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'N/A'} - {shift.clockOut ? new Date(shift.clockOut).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'N/A'}
                  </Text>
                  <Text style={styles.shiftDetails}>Task: {getTaskName(shift.taskId)}</Text>
                  <Text style={styles.shiftDescription}>{shift.description}</Text>
                </View>
                <Text
                  style={[
                    styles.approvedBadge,
                    { backgroundColor: shift.approvalStatus === 'approved' ? '#4CAF50' : '#F44336' }
                  ]}
                >
                  {shift.approvalStatus}
                </Text>
              </View>
            ))}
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
    paddingTop: 80,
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
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  shiftEmployee: { 
    fontSize: 16, 
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4
  },
  shiftDetails: { 
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2
  },
  shiftDescription: { 
    fontSize: 12, 
    color: '#6b7280', 
    marginTop: 4 
  },
  approvedBadge: { 
    color: '#fff', 
    fontSize: 12, 
    fontWeight: '600', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 4, 
    alignSelf: 'flex-start', 
    marginLeft: 8 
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
  }
});