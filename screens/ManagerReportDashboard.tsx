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
import { Picker } from '@react-native-picker/picker';

// Helpers - replace with database calls later

function getEmployees(): string[] {
  return ['Sarah Smith', 'John Doe', 'Alice Johnson'];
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
    { id: '1', employee: 'Sarah Smith', time: '9 AM – 5 PM', task: 'Food Prep', approved: true,  description: 'Helped prep meals for lunchtime rush.' },
    { id: '2', employee: 'Sarah Smith', time: '10 AM – 2 PM', task: 'Delivery',  approved: true,  description: 'Delivered five large orders across town.' },
    { id: '3', employee: 'Sarah Smith', time: '8 AM – 12 PM', task: 'Childcare', approved: false, description: 'Assisted with morning childcare activities.' },
    { id: '4', employee: 'Sarah Smith', time: '1 PM – 5 PM', task: 'WFH',       approved: true,  description: 'Completed scheduling and admin tasks.' },
    { id: '5', employee: 'Sarah Smith', time: '6 PM – 9 PM', task: 'Other',     approved: true,  description: 'Team meeting and planning session.' }
  ];
}

//

export default function TimeClockingScreen() {
  // dropdown states
  const employees = getEmployees();
  const [selectedEmployee, setSelectedEmployee] = React.useState<string>(employees[0]);

  const timeRanges = ['Week', 'Month', 'Year'];
  const [selectedTimeRange, setSelectedTimeRange] = React.useState<string>(timeRanges[0]);

  // shifts
  const recentShifts = getRecentShifts();

  // modal visibility
  const [modalVisible, setModalVisible] = React.useState(false);

  // Empty Function: Download report based on database information
  function handleGenerateReport() {
    setModalVisible(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flexColumn}>

        {/* ───── STATIC HEADER ───── */}
        <View style={styles.staticHeader}>
          {/* Title & Employee dropdown */}
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Employee Statistics</Text>

            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedEmployee}
                onValueChange={setSelectedEmployee}
                style={styles.picker56}
              >
                {employees.map((emp) => (
                  <Picker.Item key={emp} label={emp} value={emp} />
                ))}
              </Picker>
            </View>
          </View>

          <Text style={styles.selectedEmployeeText}>
            Currently Viewing: {selectedEmployee}
          </Text>

          {/* Time-range dropdown */}
          <View style={styles.timeRangeContainer}>
            <Picker
              selectedValue={selectedTimeRange}
              onValueChange={setSelectedTimeRange}
              style={[styles.picker56, { width: '100%' }]}
            >
              {timeRanges.map((tr) => (
                <Picker.Item key={tr} label={tr} value={tr} />
              ))}
            </Picker>
          </View>
        </View>

        <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingHorizontal: 16 }}>
          {/* Weekly Hours Overview */}
          <View style={styles.weeklyHoursContainer}>
            <View style={styles.weeklyHoursTextContainer}>
              <Text style={styles.weeklyHoursSubText}>
                {selectedTimeRange} hours overview
              </Text>
              <Text style={styles.weeklyHoursTitle}>
                {selectedEmployee} Overview
              </Text>
              <Text style={styles.weeklyHoursSubText}>Key for pie chart</Text>
            </View>
            <View style={styles.weeklyHoursChartContainer}>
              <Text style={styles.chartPlaceholder}>Pie Chart Goes Here</Text>
            </View>
          </View>

          {/* Task Breakdown */}
          <View style={styles.taskBreakdownContainer}>
            <Text style={styles.taskBreakdownTitle}>Task Breakdown</Text>
            <View style={styles.taskBreakdownChartContainer}>
              <Text style={styles.chartPlaceholder}>Bar Chart Goes Here</Text>
            </View>
          </View>

          {/* Recent Shifts header */}
          <Text style={styles.sectionHeader}>Recent Shifts</Text>

          {/* Recent Shift cards */}
          {recentShifts.map((shift) => (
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

        {/* ───── GENERATE REPORTS BAR ───── */}
        <TouchableOpacity
          style={styles.generateReportsContainer}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.generateReportsText}>Generate Reports</Text>
        </TouchableOpacity>
      </View>

      {/* ───── MODAL ───── */}
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Generate Report</Text>

            {/* Employee dropdown */}
            <Text style={styles.modalLabel}>Employee</Text>
            <View style={styles.modalPickerWrapper}>
              <Picker
                selectedValue={selectedEmployee}
                onValueChange={setSelectedEmployee}
                style={styles.picker56}
              >
                {employees.map((emp) => (
                  <Picker.Item key={emp} label={emp} value={emp} />
                ))}
              </Picker>
            </View>

            {/* Time‑range dropdown */}
            <Text style={styles.modalLabel}>Time Period</Text>
            <View style={styles.modalPickerWrapper}>
              <Picker
                selectedValue={selectedTimeRange}
                onValueChange={setSelectedTimeRange}
                style={styles.picker56}
              >
                {timeRanges.map((tr) => (
                  <Picker.Item key={tr} label={tr} value={tr} />
                ))}
              </Picker>
            </View>

            {/* Button */}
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

// Styles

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
  pickerWrapper: { backgroundColor: '#fff', borderRadius: 4, overflow: 'hidden' },

  // Picker Size
  picker56: { height: 56, paddingVertical: 8 },

  selectedEmployeeText: { fontSize: 16, marginBottom: 16 },
  timeRangeContainer: { backgroundColor: '#fff', borderRadius: 8, overflow: 'hidden', marginBottom: 16 },

  // Scrolling 
  scrollArea: { flex: 1 },

  // Weekly Hours Overview
  weeklyHoursContainer: { flexDirection: 'row', backgroundColor: '#E8F4F8', borderRadius: 8, padding: 16, marginBottom: 16 },
  weeklyHoursTextContainer: { flex: 1, justifyContent: 'space-around' },
  weeklyHoursTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 4 },
  weeklyHoursSubText: { fontSize: 14, marginVertical: 2 },
  weeklyHoursChartContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingLeft: 8 },

  // Task Breakdown
  taskBreakdownContainer: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 16, marginBottom: 16 },
  taskBreakdownTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  taskBreakdownChartContainer: { alignItems: 'center', justifyContent: 'center', height: 160 },

  // Placeholders
  chartPlaceholder: { fontSize: 14, fontStyle: 'italic', color: '#888' },

  // Shifts
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  shiftCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: SHIFT_CARD_COLOR, borderRadius: 8, padding: 12, marginBottom: 8 },
  shiftEmployee: { fontSize: 16, fontWeight: '600' },
  shiftDetails: { fontSize: 14 },
  shiftDescription: { fontSize: 12, color: '#666', marginTop: 2 },
  approvedBadge: { color: '#fff', fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, alignSelf: 'flex-start', marginLeft: 8 },

  // Generate Reports
  generateReportsContainer: { backgroundColor: GENERATE_COLOR, padding: 16 },
  generateReportsText: { textAlign: 'center', fontSize: 16, fontWeight: 'bold' },

  // Modal for Geneart Reports
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  modalLabel: { fontSize: 14, fontWeight: '600', marginTop: 8 },
  modalPickerWrapper: { backgroundColor: '#f2f2f2', borderRadius: 6, overflow: 'hidden', marginTop: 4 },

  primaryButton: { marginTop: 16, backgroundColor: '#2196F3', borderRadius: 6, paddingVertical: 12 },
  primaryButtonText: { color: '#fff', textAlign: 'center', fontWeight: '600' },

  closeButton: { marginTop: 8, borderRadius: 6, paddingVertical: 10, borderWidth: 1, borderColor: '#888' },
  closeButtonText: { textAlign: 'center', fontWeight: '600', color: '#333' }
});
