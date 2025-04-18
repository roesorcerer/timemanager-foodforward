import React from 'react';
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
import { BarChart } from 'react-native-gifted-charts';   // <--- NEW IMPORT


/* ───── MOCK HELPERS (replace with DB calls later) ───── */
function getEmployees(): string[] {
  return ['Sarah Smith', 'John Doe', 'Alice Johnson'];
}

interface Shift {
  id: string;
  employee: string;
  time: string;
  task: string;
  approved: boolean;
  description: string;
}

function getRecentShifts(): Shift[] {
  return [
    { id: '1', employee: 'Sarah Smith', time: '9 AM – 5 PM', task: 'Food Prep', approved: true,  description: 'Helped prep meals for lunchtime rush.' },
    { id: '2', employee: 'Sarah Smith', time: '10 AM – 2 PM', task: 'Delivery',  approved: true,  description: 'Delivered five large orders across town.' },
    { id: '3', employee: 'Sarah Smith', time: '8 AM – 12 PM', task: 'Childcare', approved: false, description: 'Assisted with morning childcare activities.' },
    { id: '4', employee: 'Sarah Smith', time: '1 PM – 5 PM', task: 'WFH',       approved: true,  description: 'Completed scheduling and admin tasks.' },
    { id: '5', employee: 'Sarah Smith', time: '6 PM – 9 PM', task: 'Other',     approved: true,  description: 'Team meeting and planning session.' }
  ];
}

/* ───── PIE & BAR DATA SOURCE ─────
   Edit the slices (percent & color) here to update both charts.
   Percent values should sum to ~100.
*/
type OverviewSlice = { key: string; percent: number; color: string };
function getHoursOverviewData(): OverviewSlice[] {
  return [
    { key: 'Food Prep',  percent: 25, color: '#4CAF50' },
    { key: 'Delivery',   percent: 20, color: '#FFC107' },
    { key: 'Childcare',  percent: 15, color: '#03A9F4' },
    { key: 'WFH',        percent: 30, color: '#9C27B0' },
    { key: 'Other',      percent: 10, color: '#FF5722' }
  ];
}

/* ───── COMPONENT ───── */
export default function TimeClockingScreen() {
  // Dropdown states
  const employees = getEmployees();
  const [selectedEmployee, setSelectedEmployee] = React.useState(employees[0]);

  const timeRanges = ['Week', 'Month', 'Year'];
  const [selectedTimeRange, setSelectedTimeRange] = React.useState(timeRanges[0]);

  // Data
  const recentShifts = getRecentShifts();
  const overviewData = React.useMemo(() => getHoursOverviewData(), []);

  // Convert for PieChart
  const pieChartData = overviewData.map(slice => ({
    key: slice.key,
    count: slice.percent,
    color: slice.color,
  }));

  // Convert for BarChart (Gifted Charts expects data array with {value, label, frontColor})
  const barChartData = overviewData.map(slice => ({
    value: slice.percent,
    label: slice.key,
    frontColor: slice.color,
  }));

  // Modal
  const [modalVisible, setModalVisible] = React.useState(false);
  function handleGenerateReport() {
    setModalVisible(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flexColumn}>

        {/* ───── HEADER (using pickers but not importing them) ───── */}
        <View style={styles.staticHeader}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Employee Statistics</Text>
            {/* Employee picker could be here (import omitted) */}
          </View>
          <Text style={styles.selectedEmployeeText}>
            Currently Viewing: {selectedEmployee}
          </Text>
          {/* Time‑range picker could be here (import omitted) */}
        </View>

        {/* ───── SCROLL CONTENT ───── */}
        <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingHorizontal: 16 }}>
          
          {/* Weekly Hours & Pie Chart */}
          <View style={styles.weeklyHoursContainer}>
            {/* Legend and texts */}
            <View style={styles.weeklyHoursTextContainer}>
              <Text style={styles.weeklyHoursSubText}>
                {selectedTimeRange} hours overview
              </Text>
              <Text style={styles.weeklyHoursTitle}>
                {selectedEmployee} Overview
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
                <PieChart data={pieChartData} length={160} />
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

                  // Make bar chart fill ~90% of container width, centered horizontally
                  style={{ width: '90%', alignSelf: 'center' }}
                />
              ) : (
                <Text style={styles.chartPlaceholder}>No data</Text>
              )}
            </View>
          </View>


          {/* Recent Shifts */}
          <Text style={styles.sectionHeader}>Recent Shifts</Text>
          {recentShifts.map(shift => (
            <View key={shift.id} style={styles.shiftCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.shiftEmployee}>{shift.employee}</Text>
                <Text style={styles.shiftDetails}>{shift.time}</Text>
                <Text style={styles.shiftDetails}>Task: {shift.task}</Text>
                <Text style={styles.shiftDescription}>{shift.description}</Text>
              </View>
              <Text
                style={[
                  styles.approvedBadge,
                  { backgroundColor: shift.approved ? '#4CAF50' : '#F44336' }
                ]}
              >
                {shift.approved ? 'Approved' : 'Pending'}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* ───── Generate Reports Bar ───── */}
        <TouchableOpacity
          style={styles.generateReportsContainer}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.generateReportsText}>Generate Reports</Text>
        </TouchableOpacity>
      </View>

      {/* ───── Modal ───── */}
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Generate Report</Text>

            {/* Employee & Time Range pickers go here (imports omitted) */}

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
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  flexColumn: { flex: 1 },

  // Header
  staticHeader: { paddingTop: 12, paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  selectedEmployeeText: { fontSize: 16, marginBottom: 16 },

  // Scroll Area
  scrollArea: { flex: 1 },

  // Weekly Hours & Pie
  weeklyHoursContainer: { flexDirection: 'row', backgroundColor: '#E8F4F8', borderRadius: 8, padding: 16, marginBottom: 16 },
  weeklyHoursTextContainer: { flex: 1, marginRight: 8 },
  weeklyHoursTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 4 },
  weeklyHoursSubText: { fontSize: 14 },
  weeklyHoursChartContainer: { alignItems: 'center', justifyContent: 'center' },

  // Legend
  legendItem:  { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  legendColor: { width: 12, height: 12, borderRadius: 2, marginRight: 6 },
  legendText:  { fontSize: 13 },

  // Task Breakdown & Bar
  taskBreakdownContainer: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 16, marginBottom: 16 },
  taskBreakdownTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  taskBreakdownChartContainer: { alignItems: 'center', justifyContent: 'center', height: 200 },

  // Placeholders
  chartPlaceholder: { fontSize: 14, fontStyle: 'italic', color: '#888' },

  // Recent Shifts
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  shiftCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: SHIFT_CARD_COLOR, borderRadius: 8, padding: 12, marginBottom: 8 },
  shiftEmployee: { fontSize: 16, fontWeight: '600' },
  shiftDetails: { fontSize: 14 },
  shiftDescription: { fontSize: 12, color: '#666', marginTop: 2 },
  approvedBadge: { color: '#fff', fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, alignSelf: 'flex-start', marginLeft: 8 },

  // Generate Reports
  generateReportsContainer: { backgroundColor: GENERATE_COLOR, padding: 16 },
  generateReportsText: { textAlign: 'center', fontSize: 16, fontWeight: 'bold' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  primaryButton: { marginTop: 16, backgroundColor: '#2196F3', borderRadius: 6, paddingVertical: 12 },
  primaryButtonText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  closeButton: { marginTop: 8, borderRadius: 6, paddingVertical: 10, borderWidth: 1, borderColor: '#888' },
  closeButtonText: { textAlign: 'center', fontWeight: '600', color: '#333' }
});
