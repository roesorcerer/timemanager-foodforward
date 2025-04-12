// screens/EditEmployeeModal.tsx
import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { User } from '../../models/Users';

interface EditEmployeeModalProps {
  visible: boolean;
  employee: User;
  onClose: () => void;
  onSave: (updatedEmployee: User) => void;
}

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({ visible, employee, onClose, onSave }) => {
  const [name, setName] = useState(employee.name);
  const [email, setEmail] = useState(employee.email);
  const [password, setPassword] = useState(employee.password);
  const [role, setRole] = useState(employee.role);

  const handleSave = () => {
    onSave({ ...employee, name, email, password, role });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
        <View className="bg-white rounded-xl p-6 w-4/5">
          <Text className="text-lg font-bold mb-2">Edit Employee</Text>
          <TextInput className="border p-2 mb-2" placeholder="Name" value={name} onChangeText={setName} />
          <TextInput className="border p-2 mb-2" placeholder="Email" value={email} onChangeText={setEmail} />
          <TextInput className="border p-2 mb-2" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
          <TextInput className="border p-2 mb-4" placeholder="Role (admin/employee)" value={role}  />
          <View className="flex-row justify-between">
            <TouchableOpacity onPress={onClose}><Text className="text-red-500">Cancel</Text></TouchableOpacity>
            <TouchableOpacity onPress={handleSave}><Text className="text-blue-500">Save</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default EditEmployeeModal;