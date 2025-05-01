// User list fetch from backend
import { View, Text, ScrollView, Image, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useState, useEffect } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../../constants/Theme';
import Button from '../../components/Button';
import MapButton from '../../components/MapButton';
import AddEmployeeModal from './AddEmployeeModal';
import EditEmployeeModal from './EditEmployeeModel';
import RemoveEmployeeModal from './RemoveEmployeeModal';
import { User } from '../../models/User';
import { useUserList } from '../../hooks/useUsersList';
import { useEmployeeManagement } from '../../hooks/useEmployeeManagement';

interface NewEmployee {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'employee';
  createdAt: string;
  updatedAt: string;
}

const EmployeeManagerScreen = () => {
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [isRemoveModalVisible, setRemoveModalVisible] = useState(false);
  const [employeeList, setEmployeeList] = useState<User[]>([]);

  
  
  const { users, loading: loadingUsers, refreshUsers } = useUserList();
  const { addEmployee, deleteEmployee, loading: loadingManagement } = useEmployeeManagement();
  
  // Load users only once when component mounts
  useEffect(() => {
    const loadInitialData = async () => {
      await refreshUsers();
    };
    loadInitialData();
  }, []); // Empty dependency array means this only runs once

  // Update local state when users change
  useEffect(() => {
    setEmployeeList(users);
  }, [users]);

  // Opens a modal for adding a new user
  const handleAddEmployee = () => setAddModalVisible(true);

    // Opens the modal for deleting a task
    const handleRemoveEmployee = () => {
      setRemoveModalVisible(true);
    };

  const handleSaveNewEmployee = async (newEmployee: User) => {
    if (!newEmployee.name.trim()) return; // If Employee Name is empty, don't save

    const employeeToAdd = {
      id: Date.now().toString(), // Generate a unique ID
      name: newEmployee.name.trim(),
      email: newEmployee.email.trim(),
      passoword: newEmployee.password,
      role: newEmployee.role
    };

    const createdEmployee = await addEmployee(employeeToAdd);
    if (createdEmployee) {
      refreshUsers(); // Refresh the Employee list
      setAddModalVisible(false);
    }
  };

  const handleSaveEditedEmployee = async (updatedEmployee: User) => {
    setEditModalVisible(false);
    await refreshUsers();
  };


  const handleDeleteEmployee = async (employeeId: string | number | undefined) => {
    if (!employeeId) return;
    const success = await deleteEmployee(employeeId.toString());
    if (success) {
      await refreshUsers();
    }
  };

  const handleSaveRemovedUser = async (employeeId: string) => {
    const success = await deleteEmployee(employeeId.toString());
    if (success) {
      refreshUsers(); // Refresh the Employee list
      setRemoveModalVisible(false);
    }
  };


  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Employee Management</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddEmployee}
          >
            <FontAwesome5 name="plus" size={16} color="#fff" />
            <Text style={styles.addButtonText}>Add Employee</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Current Employees</Text>

          {employeeList.map((user) => (
            <View key={user.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.profileRow}>
                  <FontAwesome5 name='user-circle' size={30} color='#515151' />
                  <Text style={styles.employeeName}>{user.name}</Text>
                </View>
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.approveButton}
                    onPress={() => {
                      setSelectedEmployee(user);
                      setEditModalVisible(true);
                    }}>
                    <Text style={styles.buttonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => handleRemoveEmployee()}>
                    <Text style={styles.buttonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='envelope' size={20} color='#030303' />
                  <Text style={styles.detailText}>{user.email}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='user-tag' size={20} color='#030303' />
                  <Text style={styles.detailText}>Role: {user.role}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {selectedEmployee && (
        <EditEmployeeModal
          visible={isEditModalVisible}
          onClose={() => {
            setEditModalVisible(false);
            setSelectedEmployee(null);
          }}
          employee={selectedEmployee}
          onSave={handleSaveEditedEmployee}
        />
      )}

      <AddEmployeeModal
        visible={isAddModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleSaveNewEmployee}
      />
      <RemoveEmployeeModal
        visible={isRemoveModalVisible}
        employeeList={employeeList}
        onClose={() => setRemoveModalVisible(false)}
        onConfirm={handleSaveRemovedUser}
      />

    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#eef3f9', 
    paddingHorizontal: 16, 
    paddingVertical: 24,
    paddingTop: 140,
  },
  headerContainer: { 
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  header: { 
    fontSize: 24, 
    fontWeight: '600', 
    color: '#1f2937' 
  },
  addButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14
  },
  cardContainer: { 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    padding: 20, 
    marginBottom: 16, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 6, 
    elevation: 2 
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 12 
  },
  card: { 
    backgroundColor: '#f9f4ee', 
    borderRadius: 12, 
    borderColor: '#e2e8f0', 
    borderWidth: 1, 
    padding: 16, 
    marginBottom: 12, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 4 
  },
  topRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  profileRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  employeeName: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#333', 
    marginLeft: 8 
  },
  buttonRow: { 
    flexDirection: 'row' 
  },
  approveButton: { 
    backgroundColor: '#cde4b3', 
    borderRadius: 20, 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    marginRight: 8 
  },
  rejectButton: { 
    backgroundColor: '#f4a3a3', 
    borderRadius: 20, 
    paddingHorizontal: 12, 
    paddingVertical: 6 
  },
  buttonText: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#000' 
  },
  detailGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  detailItem: { 
    width: '48%', 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  detailText: { 
    marginLeft: 8, 
    fontSize: 13, 
    color: '#030303' 
  },
});

export default EmployeeManagerScreen;
