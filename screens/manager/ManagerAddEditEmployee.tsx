// screens/EmployeeManagerScreen.tsx
import { View, Text, ScrollView } from 'react-native';
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../../constants/Theme';
import Button from '../../components/Button';
import MapButton from '../../components/MapButton';
import AddEmployeeModal from './AddEmployeeModal';
import EditEmployeeModal from './EditEmployeeModel';
import { User } from '../../models/Users';

const EMPLOYEE_STORAGE_KEY = 'employee_list';

const EmployeeManagerScreen = () => {
  const [employeeList, setEmployeeList] = useState<User[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);

  const openEditModal = (employee: User) => {
    setSelectedEmployee(employee);
    setEditModalVisible(true);
  };

  const handleAddEmployee = () => setAddModalVisible(true);

  const handleSaveNewEmployee = async (newEmployee: Omit<User, 'id'>) => {
    const newId = Date.now().toString();
    const employeeToAdd: User = { id: newId, ...newEmployee };
    const updatedList = [...employeeList, employeeToAdd];
    setEmployeeList(updatedList);

    try {
      await AsyncStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (error) {
      console.error('Error saving employee:', error);
    }

    setAddModalVisible(false);
  }

  const handleSaveEditedEmployee = async (updatedEmployee: User) => {
    const updatedList = employeeList.map((User) =>
      User.id === updatedEmployee.id ? updatedEmployee : User
    );
    setEmployeeList(updatedList);

    try {
      await AsyncStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (error) {
      console.error('Error updating employee:', error);
    }

    setEditModalVisible(false);
  };

  const handleRemoveEmployee = async (id: string) => {
    const filteredList = employeeList.filter(User => User.id !== id);
    setEmployeeList(filteredList);

    try {
      await AsyncStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(filteredList));
    } catch (error) {
      console.error('Error removing employee:', error);
    }
  };

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const stored = await AsyncStorage.getItem(EMPLOYEE_STORAGE_KEY);
        if (stored) {
          setEmployeeList(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Error loading employees:', error);
      }
    };
    loadEmployees();
  }, []);

  return (
    <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
      <ScrollView>
        <Text className='text-2xl font-semibold text-gray-800 text-center mb-6'>
          Employee Manager
        </Text>

        <View className='bg-white rounded-lg px-5 py-5 mb-6 shadow-md'>
          <Text className='text-lg font-medium text-gray-800 mb-3'>Employee List</Text>
          {employeeList.map((User) => (
            <View key={User.id} className='my-2 px-4 py-3 rounded-[25px] border-2 border-[#f4eef9] bg-[#f9f4ee] shadow-md flex-row justify-between items-center'>
              <View className='flex-1 pr-4'>
                <Text className='text-lg font-semibold text-gray-800'>{User.name}</Text>
                <Text className='text-sm text-gray-600'>{User.email}</Text>
              </View>
              <View className='flex-row space-x-2'>
                <MapButton onPress={() => openEditModal(User)} title='Edit' color={Colors.light.buttonPrimary} />
                {/*<MapButton onPress={() => handleRemoveEmployee(User.name)} title='Remove' color='#ff4444' /> */}
              </View>
            </View>
          ))}
        </View>

        <View className='bg-white rounded-lg px-3 py-4 shadow-md'>
          <FontAwesome5 name='plus-square' size={18} color='#4b5563' style={{ marginBottom: 6 }} />
          <Text className='font-bold text-gray-800 mb-1'>Add Employee</Text>
          <Text className='text-xs text-gray-600 mb-2'>Add a new employee who can log in</Text>
          <Button onPress={handleAddEmployee} title='Add' color={Colors.light.buttonSecondary} width='100%' />
        </View>
      </ScrollView>

      {selectedEmployee && (
        <EditEmployeeModal
          visible={isEditModalVisible}
          onClose={() => setEditModalVisible(false)}
          employee={selectedEmployee}
          onSave={handleSaveEditedEmployee}
        />
      )}

      <AddEmployeeModal
        visible={isAddModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleSaveNewEmployee}
      />
    </View>
  );
};

export default EmployeeManagerScreen;
