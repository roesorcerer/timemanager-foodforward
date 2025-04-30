import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  Pressable
} from 'react-native';
import PieChart from 'react-native-expo-pie-chart';
import { BarChart } from 'react-native-gifted-charts';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import { Picker } from '@react-native-picker/picker';
import { User } from '../../models/Users';
import { TimeEntry } from '../../models/TimeEntry';
import { useTaskList } from '../../hooks/useTasks';
import { Tasks } from '../../models/Tasks';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { API_URL } from '@/config/env';

interface User {
  id: string;
  name: string;
}

interface Shift {
  id: number;
  userId: string;
  userName: string;
  clockIn: string;
  clockOut: string;
  isClockedIn: number;
  duration: number;
  hours_worked: number;
  taskId: string | null;
  description: string;
  approvalStatus: string;
  createdAt: string;
  updatedAt: string;
}

type OverviewSlice = { key: string; percent: number; color: string };

/* ───── COMPONENT ───── */
export default function TimeClockingScreen() {
  const { getRecentlyProcessedShifts } = useTimeManagement();
  const { tasks, loading: tasksLoading, error: tasksError } = useTaskList();
  const [recentShifts, setRecentShifts] = useState<TimeEntry[]>([]);
  const [overviewData, setOverviewData] = useState<OverviewSlice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [users, setUsers] = useState<User[]>([]);

  const timeRanges = ['Week', 'Month', 'Year'];
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRanges[0]);
  const [modalVisible, setModalVisible] = useState(false);

  // Helper function to get task name from taskId
  const getTaskName = (taskId: string | null | undefined): string => {
    if (!taskId) return 'Other';
    const task = tasks.find(t => t.id === taskId);
    return task?.name || 'Other';
  };

  // Fetch shifts and calculate overview data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch recent shifts
        const shifts = await getRecentlyProcessedShifts();
        console.log('Received shifts:', shifts);
        setRecentShifts(shifts || []);

        // Extract unique users
        const uniqueUsers = (shifts || []).reduce((acc: User[], shift: TimeEntry) => {
          if (!acc.find(u => u.id === shift.userId)) {
            acc.push({ 
              id: shift.userId, 
              name: shift.userName || 'Unknown User',
              email: '',
              role: 'user'
            });
          }
          return acc;
        }, []);
        setUsers(uniqueUsers);

        // Calculate overview data for all shifts by default
        const taskCounts: { [key: string]: number } = {};
        let totalHours = 0;

        // Process all shifts by default
        (shifts || []).forEach((shift: TimeEntry) => {
          if (shift.approvalStatus === 'approved') {
            const taskName = getTaskName(shift.taskId);
            const hours = shift.duration ? shift.duration / 3600 : 0; // Convert seconds to hours
            taskCounts[taskName] = (taskCounts[taskName] || 0) + hours;
            totalHours += hours;
          }
        });

        // Convert to percentages
        const overview: OverviewSlice[] = Object.entries(taskCounts).map(([task, hours]) => ({
          key: task,
          percent: Math.round((hours / totalHours) * 100),
          color: getColorForTask(task)
        }));

        setOverviewData(overview);
      } catch (err) {
        setError('Failed to fetch shift data');
        console.error('Error fetching shifts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [tasks]);

  // Add a new effect to update data when user selection changes
  useEffect(() => {
    if (recentShifts.length > 0) {
      const taskCounts: { [key: string]: number } = {};
      let totalHours = 0;

      const filteredShifts = selectedUser === 'all' 
        ? recentShifts 
        : recentShifts.filter((shift: TimeEntry) => shift.userId === selectedUser);

      filteredShifts.forEach((shift: TimeEntry) => {
        if (shift.approvalStatus === 'approved') {
          const taskName = getTaskName(shift.taskId);
          const hours = shift.duration ? shift.duration / 3600 : 0;
          taskCounts[taskName] = (taskCounts[taskName] || 0) + hours;
          totalHours += hours;
        }
      });

      const overview: OverviewSlice[] = Object.entries(taskCounts).map(([task, hours]) => ({
        key: task,
        percent: Math.round((hours / totalHours) * 100),
        color: getColorForTask(task)
      }));

      setOverviewData(overview);
    }
  }, [selectedUser, recentShifts, tasks]); // Add tasks as a dependency

  // Helper function to get colors for tasks
  const getColorForTask = (task: string): string => {
    const colors: { [key: string]: string } = {
      'Cooking': '#4CAF50',
      'Dishes': '#FFC107',
      'Delivery': '#03A9F4',
      'Cleaning': '#9C27B0',
      'Other': '#FF5722'
    };
    return colors[task] || '#607D8B';
  };

  // Convert for PieChart
  const pieChartData = overviewData.map(slice => ({
    key: slice.key,
    count: slice.percent,
    color: slice.color,
  }));

  // Convert for BarChart
  const barChartData = overviewData.map(slice => ({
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
          const hours = (e.duration / 60).toFixed(2);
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

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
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
                {selectedTimeRange} hours overview
              </Text>
              <Text style={styles.weeklyHoursTitle}>
                Task Distribution
              </Text>

              {/* Legend */}
              {overviewData.map(slice => (
                <View key={slice.key} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: slice.color }]} />
                  <Text style={styles.legendText}>
                    {slice.key} – {slice.percent}%
                  </Text>
                </View>
              ))}
            </View>

            {/* Pie Chart */}
            <View style={styles.weeklyHoursChartContainer}>
              {pieChartData.length ? (
                <PieChart 
                  data={pieChartData} 
                  length={160}
                  rotation={0}
                  zeroTotalCircleColor="#E0E0E0"
                  containerProps={{}}
                  svgProps={{}}
                  gProps={{}}
                  circleProps={{}}
                />
              ) : (
                <Text style={styles.chartPlaceholder}>No data</Text>
              )}
            </View>
          </View>

          {/* Task Breakdown & Bar Chart */}
          <View style={styles.taskBreakdownContainer}>
            <Text style={styles.taskBreakdownTitle}>Task Breakdown</Text>
            <View style={styles.taskBreakdownChartContainer}>
              {barChartData.length ? (
                <BarChart
                  data={barChartData}
                  height={200}
                  barWidth={40}
                  spacing={12}
                  initialSpacing={12}
                  yAxisThickness={0}
                  xAxisThickness={0}
                  width={300}
                />
              ) : (
                <Text style={styles.chartPlaceholder}>No data</Text>
              )}
            </View>
          </View>

          {/* Recent Shifts */}
          <Text style={styles.sectionHeader}>Recent Shifts</Text>
          {recentShifts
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
