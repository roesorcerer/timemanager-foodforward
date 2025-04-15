import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';
import { Picker } from '@react-native-picker/picker';


interface EmployeeBreakdownProps {
  employeeId: string;
}

interface EmployeeData {
  id: string;
  name: string;
  email: string;
  maxHours: number;
  photoUrl: string;
  lastTimesheet: string;
  lastTask: string;
  hoursWorked: number;
  hoursTotal: number;
}

const fetchEmployeeDetails = (id: string): EmployeeData => ({
  id,
  name: 'Sarah Smith',
  email: 'sarah@sarah.com',
  maxHours: 10,
  photoUrl: 'https://randomuser.me/api/portraits/women/65.jpg',
  lastTimesheet: 'Monday 03/10/2025 08:00am to 01:00pm',
  lastTask: 'Food Prep',
  hoursWorked: 5,
  hoursTotal: 10
});


const EmployeeBreakdownScreen: React.FC<EmployeeBreakdownProps> = ({ employeeId }) => {
  const emp = fetchEmployeeDetails(employeeId);

  // local editable state
  const [name, setName] = React.useState(emp.name);
  const [maxHours, setMaxHours] = React.useState(String(emp.maxHours));
  const [email, setEmail] = React.useState(emp.email);
  const [dateRange, setDateRange] = React.useState<string | undefined>(undefined);

  // Empty Delete event when database is setup
  const handleDelete = () => {
    // Empty
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Profile */}
      <Image source={{ uri: emp.photoUrl }} style={styles.avatar} />
      <Text style={styles.title}>Employee Breakdown</Text>
      <Text style={styles.subTitle}>{emp.name}</Text>

      {/* Employee Information */}
      <Text style={styles.sectionHeader}>Employee Information</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Last Time Sheet Submitted:</Text>
        <Text style={styles.value}>{emp.lastTimesheet}</Text>

        <Text style={[styles.label, { marginTop: 12 }]}>Last Task Performed:</Text>
        <Text style={styles.value}>{emp.lastTask}</Text>
      </View>

      {/* Total Hours Worked */}
      <View style={styles.card}>
        <Text style={styles.label}>Total Hours Worked</Text>

        {/* Time Range dropdown */}
        <View style={styles.dropdownWrapper}>
          <Picker
            selectedValue={dateRange}
            onValueChange={(v) => setDateRange(v)}
            style={{ flex: 1 }}
          >
            <Picker.Item label="Select Date Range" value={undefined} />
            <Picker.Item label="Week" value="week" />
            <Picker.Item label="Month" value="month" />
            <Picker.Item label="Year" value="year" />
          </Picker>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressRow}>
          <View
            style={[
              styles.progressBar,
              { width: `${(emp.hoursWorked / emp.hoursTotal) * 100}%` }
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {emp.hoursWorked}/{emp.hoursTotal}
        </Text>
      </View>

      {/* Editable Details */}
      <View style={styles.card}>
        <Text style={styles.label}>Employee Details:</Text>

        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Employee Name"
        />
        <TextInput
          style={styles.input}
          value={maxHours}
          onChangeText={setMaxHours}
          placeholder="Max Hours"
          keyboardType="number-pad"
        />
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
        />
      </View>

      {/* Delete button */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteText}>Delete Employee</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default EmployeeBreakdownScreen;


const BG = '#ECF1F6';
const CARD_BG = '#FAFBEA';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, padding: 16 },
  avatar: { width: 70, height: 70, borderRadius: 35, alignSelf: 'center', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  subTitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 16 },

  sectionHeader: { fontSize: 16, fontWeight: '700', marginBottom: 8 },

  card: { backgroundColor: CARD_BG, borderRadius: 12, padding: 16, marginBottom: 16 },

  label: { fontSize: 14, fontWeight: '600' },
  value: { fontSize: 14, marginTop: 4 },

  dropdownWrapper: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden'
  },

  progressRow: {
    height: 6,
    backgroundColor: '#ccc',
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden'
  },
  progressBar: { height: '100%', backgroundColor: '#E76F23' },
  progressText: { fontSize: 12, textAlign: 'right', marginTop: 4 },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginTop: 8
  },

  deleteBtn: {
    alignSelf: 'center',
    backgroundColor: '#8B4D55',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8
  },
  deleteText: { color: '#fff', fontWeight: '600' }
});
