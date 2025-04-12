// screens/AddEmployeeModal.tsx
import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { User } from '../../models/Users';

interface AddEmployeeModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (newEmployee: Omit<User, 'id'>) => void;
}

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ visible, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'employee'>('employee');

  const handleAdd = () => {
    if (!name || !email || !password) return;
    onAdd({ name, email, password, role });
    setName('');
    setEmail('');
    setPassword('');
    setRole('employee');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
        <View className="bg-white rounded-xl p-6 w-4/5">
          <Text className="text-lg font-bold mb-2">Add New Employee</Text>
          <TextInput className="border p-2 mb-2" placeholder="Name" value={name} onChangeText={setName} />
          <TextInput className="border p-2 mb-2" placeholder="Email" value={email} onChangeText={setEmail} />
          <TextInput className="border p-2 mb-2" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
          <TextInput className="border p-2 mb-4" placeholder="Role (admin/employee)" value={role}  />
          <View className="flex-row justify-between">
            <TouchableOpacity onPress={onClose}><Text className="text-red-500">Cancel</Text></TouchableOpacity>
            <TouchableOpacity onPress={handleAdd}><Text className="text-blue-500">Add</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AddEmployeeModal;
