// screens/AddTaskModal.tsx
import { View, Text, Modal, TextInput, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';


//TO DO: Add and remove tasks from sqlite 


// Props that are passed to the modal
interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (newTask: { name: string; description: string }) => void;
}

const AddTaskModal = ({ visible, onClose, onAdd }: AddTaskModalProps) => {
  // State for the task name input
  const [name, setName] = useState('');
  
  // State for the task description input
  const [description, setDescription] = useState('');

  // Handles the Add button click in the modal
  const handleAdd = () => {
    onAdd({ name, description });
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
        {/* Modal Box */}
        <View className="w-4/5 bg-white p-4 rounded-lg">
          {/* Modal Header */}
          <Text className="text-lg font-bold mb-4">Add Task</Text>

          {/* Task Name Input */}
          <TextInput
            className="border border-gray-300 rounded p-2 mb-4"
            placeholder="Task Name"
            value={name}
            onChangeText={setName}
          />

          {/* Task Description Input */}
          <TextInput
            className="border border-gray-300 rounded p-2 mb-4"
            placeholder="Task Description"
            value={description}
            onChangeText={setDescription}
          />

          {/* Modal Action Buttons */}
          <View className="flex-row justify-between">
            
            {/* Cancel Button */}
            <TouchableOpacity onPress={onClose} className="bg-red-300 px-4 py-2 rounded-xl">
              <Text className="text-white font-medium">Cancel</Text>
            </TouchableOpacity>

            {/* Add Button */}
            <TouchableOpacity onPress={handleAdd} className="bg-green-400 px-4 py-2 rounded-xl">
              <Text className="text-white font-medium">Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AddTaskModal;
