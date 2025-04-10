// screens/EditTaskModal.tsx
import { View, Text, Modal, TextInput, TouchableOpacity } from 'react-native';
import React, { useState, useEffect } from 'react';

// Props that are passed to the modal
interface EditTaskModalProps {
  visible: boolean;
  onClose: () => void;
  task: { id: number; name: string; description: string };
  onSave: (updatedTask: { id: number; name: string; description: string }) => void;
}


const EditTaskModal = ({ visible, onClose, task, onSave }: EditTaskModalProps) => {
  
  // State for task name
  const [name, setName] = useState(task.name);

  // State for task description
  const [description, setDescription] = useState(task.description);

  // Update the name and description based on the task which was selected
  useEffect(() => {
    setName(task.name);
    setDescription(task.description);
  }, [task]);

  // Handles editions saving
  const handleSave = () => {
    onSave({ id: task.id, name, description });
    onClose();
  };


  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-center items-center bg-black/40">
      {/* Modal Box */}
        <View className="w-[90%] bg-white p-6 rounded-2xl shadow-lg">
          {/* Modal Header */}
          <Text className="text-xl font-semibold text-gray-800 mb-4 text-center">Edit Task</Text>

          {/* Task Name Input */}
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Task Name"
            className="border border-gray-300 rounded-xl px-4 py-2 mb-4 text-gray-800"
          />

          {/* Task Description Input */}
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Task Description"
            multiline
            numberOfLines={3}
            className="border border-gray-300 rounded-xl px-4 py-2 mb-4 text-gray-800"
          />

          {/* Modal Action Buttons */}
          <View className="flex-row justify-between">

            {/* Cancel Button */}
            <TouchableOpacity onPress={onClose} className="bg-red-300 px-4 py-2 rounded-xl">
              <Text className="text-white font-medium">Cancel</Text>
            </TouchableOpacity>

            {/* Save Button */}
            <TouchableOpacity onPress={handleSave} className="bg-green-400 px-4 py-2 rounded-xl">
              <Text className="text-white font-medium">Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};


export default EditTaskModal;
