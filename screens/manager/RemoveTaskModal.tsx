// components/RemoveTaskModal.tsx
import React, { useState } from 'react';
import { View, Text, Pressable, FlatList, Modal } from 'react-native';
import Button from '../../components/Button'; 
import { Colors, GlobalStyles, Fonts } from '../../constants/Theme';

interface RemoveTaskModalProps {
  visible: boolean;
  tasks: Array<{ id: number; name: string }>;
  onClose: () => void;
  onConfirm: (taskId: number) => void;
}

const RemoveTaskModal = ({ visible, tasks, onClose, onConfirm }: RemoveTaskModalProps) => {
  const [selectedTask, setSelectedTask] = useState<number | null>(null);

  // Handle Confirm Action: If a task is selected, confirm the removal
  const handleRemove = () => {
    if (selectedTask !== null) {
      onConfirm(selectedTask); // Pass selected task to parent
      setSelectedTask(null);   // Clear the selected task
    }
  };

  

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
        {/* Modal Box */}
        <View className="w-4/5 bg-white p-4 rounded-lg">
          {/* Modal Header */}
          <Text className="text-lg font-bold mb-4">Select Task to Remove</Text>

          {/* FlatList with Tasks */}
          <FlatList
            data={tasks}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Pressable
                className={`p-4 mb-2 rounded-lg border-2 ${selectedTask === item.id ? 'bg-blue-200' : 'bg-white'} border-gray-300`}
                onPress={() => setSelectedTask(item.id)}
              >
                <Text className="text-base">{item.name}</Text>
              </Pressable>
            )}
            style={{ maxHeight: 200 }}
          />

          {/* Modal Action Buttons */}
          <View className="flex-row justify-between">
            <Button
              title="Cancel"
              onPress={onClose} 
              color={Colors.light.buttonSecondary}
            />
            <Button
              title="Confirm"
              onPress={handleRemove}
              color={Colors.light.buttonPrimary}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default RemoveTaskModal;
