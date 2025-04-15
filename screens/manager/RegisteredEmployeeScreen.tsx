import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';

interface EmployeeCard {
  id: string;
  name: string;
  hoursWorked: number;
  tasks: string[];
  photoUrl: string;
}

// When edit or add new employee is pressed
interface Props {
  onEdit?: (employeeId: string) => void;
  onAddNew?: () => void;
}

// Replace with database calls
const getRegisteredEmployees = (): EmployeeCard[] => [
  {
    id: 'emp‑001',
    name: 'Sarah Smith',
    hoursWorked: 35,
    tasks: ['Inventory', 'Customer Service'],
    photoUrl: 'https://randomuser.me/api/portraits/women/65.jpg'
  },
  {
    id: 'emp‑002',
    name: 'James Liu',
    hoursWorked: 40,
    tasks: ['Cooking', 'Cleaning'],
    photoUrl: 'https://randomuser.me/api/portraits/men/32.jpg'
  },
  {
    id: 'emp‑003',
    name: 'Sophia Kim',
    hoursWorked: 38,
    tasks: ['Cashier', 'Stocking'],
    photoUrl: 'https://randomuser.me/api/portraits/women/44.jpg'
  },
  {
    id: 'emp‑004',
    name: 'Carlos Ortega',
    hoursWorked: 42,
    tasks: ['Delivery', 'Maintenance'],
    photoUrl: 'https://randomuser.me/api/portraits/men/75.jpg'
  }
];


const RegisteredEmployeesScreen: React.FC<Props> = ({
  onEdit,
  onAddNew
}) => {
  const employees = getRegisteredEmployees();

  // Change later so the handle event navigates to another screen
  const handleEdit = (id: string) =>
    onEdit ? onEdit(id) : console.log('Edit pressed for', id);

  const handleAddNew = () =>
    onAddNew ? onAddNew() : console.log('Add New Employee pressed');

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Registered Employees</Text>
        <Text style={styles.subtitle}>Overview of Registered Employees</Text>
      </View>

      {/* Employee list */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      >
        {employees.map((emp) => (
          <View key={emp.id} style={styles.card}>
            <Image source={{ uri: emp.photoUrl }} style={styles.avatar} />
            <View style={styles.info}>
              <Text style={styles.name}>{emp.name}</Text>
              <Text style={styles.meta}>Hours Worked: {emp.hoursWorked}</Text>
              <Text style={styles.meta}>Tasks: {emp.tasks.join(', ')}</Text>
            </View>

            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => handleEdit(emp.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Add New Employee button */}
        <TouchableOpacity
          style={styles.addBtn}
          activeOpacity={0.8}
          onPress={handleAddNew}
        >
          <Text style={styles.addText}>Add New Employee</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RegisteredEmployeesScreen;


const CARD_BG = '#F6F8F6';
const EDIT_BG = '#8B4D55';
const ADD_BG  = '#D6E9C6';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },

  header: { paddingTop: 12, paddingHorizontal: 16, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666' },

  scrollArea: { flex: 1 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16
  },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 12 },

  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  meta: { fontSize: 13, color: '#555' },

  editBtn: {
    backgroundColor: EDIT_BG,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20
  },
  editText: { color: '#fff', fontWeight: '600' },

  addBtn: {
    alignSelf: 'center',
    backgroundColor: ADD_BG,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8
  },
  addText: { fontSize: 15, fontWeight: '600', color: '#3A4E2E' }
});
