// User list fetch from backend
import { View, Text, ScrollView, Image } from 'react-native';
import React, { useState, useEffect } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../../constants/Theme';
import Button from '../../components/Button';
import MapButton from '../../components/MapButton';
import AddEmployeeModal from './AddEmployeeModal';
import EditEmployeeModal from './EditEmployeeModel';
import { User } from '../../models/Users';
import { useRegisterUser } from '@/hooks/useRegisterUser';
import { API_URL } from '../../config/env';
import { useUserList } from '../../hooks/useUsersList';

const EmployeeManagerScreen = () => {

  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const { users: employeeList, loading, refreshUsers } = useUserList();
  const { registerUser, isRegistering } = useRegisterUser();

  const openEditModal = (employee: User) => {
    setSelectedEmployee(employee);
    setEditModalVisible(true);
  };

  const handleAddEmployee = () => setAddModalVisible(true);

  const handleSaveNewEmployee = async (newEmployee: Omit<User, 'id'>) => {
    const result = await registerUser(newEmployee);
    if (result) {
      await refreshUsers();
    }
    setAddModalVisible(false);
  };

  const handleSaveEditedEmployee = async (updatedEmployee: User) => {
   
    await refreshUsers(); 
    setEditModalVisible(false);
  };




  return (
    <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
      <ScrollView>
        <Text className='text-2xl font-semibold text-gray-800 text-center mb-6'>
          Registered Employees
        </Text>

        <View className='bg-white rounded-lg px-5 py-5 mb-6 shadow-md'>
          <Text className='text-lg font-medium text-gray-800 mb-3'>Employee List</Text>
          {employeeList.map((user) => (
            <View
              key={user.id}
              className='my-3 px-4 py-4 rounded-[25px] border-2 border-[#f4eef9] bg-[#f9f4ee] shadow-md flex-row items-center'
            >
              {user.profilePic ? (
                <Image
                  source={{ uri: user.profilePic }}
                  className='w-12 h-12 rounded-full mr-4'
                />
              ) : (
                <View className='w-12 h-12 rounded-full bg-gray-300 mr-4 items-center justify-center'>
                  <Text className='text-white'>👤</Text>
                </View>
              )}
              <View className='flex-1'>
                <Text className='text-lg font-semibold text-gray-800'>{user.name}</Text>
                <Text className='text-sm text-gray-600'>{user.email}</Text>
              </View>
              <MapButton onPress={() => openEditModal(user)} title='Edit' color={Colors.light.buttonPrimary} />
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
