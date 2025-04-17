// screens/TaskManagerScreen.tsx
import {View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Pressable} from 'react-native';
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../../constants/Theme';
import Button from '../../components/Button';
import MapButton from '../../components/MapButton';
import EditTaskModal from '../manager/EditTaskModal';
import AddTaskModal from '../manager/AddTaskModal';
import RemoveTaskModal from '../manager/RemoveTaskModal';

import mockData from '../../json(manager)/data.json';

// Key which is used to access AsyncStorage
const tasks_async = 'tasks_data';

// Task object structure
// Task is found in data.json (placeholder, will be replaced by actual database)
interface Task {
  id: number;
  name: string;
  description: string;
}

const TaskManagerScreen = () => {
  // Keeps tracks all tasks
  const [taskList, setTasks] = useState<Task[]>([]);

  // Keeps track of which task is currently selected for editing
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Controls EditTaskModal visibility
  const [isEditModalVisible, setEditModalVisible] = useState(false);

  // Controls AddTaskModal visibility
  const [isAddModalVisible, setAddModalVisible] = useState(false);

  // Controls whether the add task modal is shown
  const [isRemoveModalVisible, setRemoveModalVisible] = useState(false);

  // Opens the edit modal with the selected task
  const openEditModal = (task: Task) => {
    setSelectedTask(task);
    setEditModalVisible(true);
  };

  // Opens the modal for adding a new task
  const handleAddTask = () => {
    setAddModalVisible(true);
  };

  // Opens the modal for deleting a task
  const handleRemoveTask = () => {
    setRemoveModalVisible(true);
  };

  

  // Saves a new task to AsyncStorage and updates the UI
  const handleSaveNewTask = async (newTask: { name: string; description: string }) => {
    if (!newTask.name.trim()) return; // If Task Name is empty, don't save

    const newId = taskList.length > 0 ? Math.max(...taskList.map(t => t.id)) + 1 : 1; // Generate id

    // New Task Object
    const taskToAdd: Task = {
      id: newId,
      name: newTask.name.trim(),
      description: newTask.description.trim(),
    };

    // New Updated list created
    const updatedList = [...taskList, taskToAdd];

    // New list is updated 
    setTasks(updatedList);
    
    // Save updated list
    try {
      await AsyncStorage.setItem(tasks_async, JSON.stringify({ tasks: updatedList }));
    } catch (error) {
      console.error('Failed to save new task to AsyncStorage:', error);
    }

    setAddModalVisible(false);
  };

  // Saves changes made to an existing task
  const handleSaveEditedTask = async (updatedTask: Task) => {
    const updatedList = taskList.map((task) =>
      task.id === updatedTask.id ? updatedTask : task
    );
    setTasks(updatedList);

    try {
      await AsyncStorage.setItem(tasks_async, JSON.stringify({ tasks: updatedList }));
    } catch (error) {
      console.error('Failed to update AsyncStorage:', error);
    }

    setEditModalVisible(false);
  };


  const handleSaveRemovedTask = async (taskId: number) => {
    try {
      // Load current tasks from AsyncStorage
      const stored = await AsyncStorage.getItem(tasks_async);
      let currentTasks: Task[] = [];
  
      if (stored) {
        const parsed = JSON.parse(stored);
        currentTasks = parsed.tasks || [];
      }
  
      // Remove the task
      const updatedTasks = currentTasks.filter(task => task.id !== taskId);
  
      // Update state and AsyncStorage
      setTasks(updatedTasks);
      await AsyncStorage.setItem(tasks_async, JSON.stringify({ tasks: updatedTasks }));
    } catch (error) {
      console.error('Failed to delete task from AsyncStorage:', error);
    }

    setRemoveModalVisible(false);
  };

  // Loads initial task data into the app when it starts
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Load mock data every time app starts (for testing)
        await AsyncStorage.setItem(tasks_async, JSON.stringify(mockData));

        const tasksData = await AsyncStorage.getItem(tasks_async);
        if (tasksData) {
          const parsedData = JSON.parse(tasksData);
          setTasks(parsedData.tasks);
        }
      } catch (error) {
        console.error('Cannot initialize data:', error);
      }
    };

    initializeData();
  }, []);

  return (
    <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
      <ScrollView>
        {/* Header */}
        <View className="mb-6">
          <Text className='text-2xl font-semibold text-gray-800 text-center'>
            Task Manager
          </Text>
        </View>

        {/* Task List */}
        <View className='bg-white rounded-lg px-5 py-5 mb-6 shadow-md'>
          <Text className='text-lg font-medium text-gray-800 mb-3'>Task List</Text>

          <View className="mt-[10px]">
            {taskList.map((task) => (
              <View
                key={task.id}
                className="my-2 px-4 py-3 rounded-[25px] border-2 border-[#f4eef9] bg-[#f9f4ee] shadow-md flex-row justify-between items-center"
              >
                {/* Task Info */}
                <View className="flex-1 pr-4">
                  <Text className="text-lg font-semibold text-gray-800">{task.name}</Text>
                  <Text className="text-sm text-gray-600">{task.description}</Text>
                </View>

                {/* Edit Task Button */}
                <MapButton
                  onPress={() => openEditModal(task)}
                  title="Edit"
                  color={Colors.light.buttonPrimary}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Bottom Action Buttons For Removing/Adding Tasks */}
        <View className="flex-row space-x-3 mb-6">
          {/* Placeholder Remove Task Box */}
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <FontAwesome5
              name="minus-square"
              size={18}
              color="#4b5563"
              style={{ marginBottom: 6 }}
            />
            <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>
              Remove Task
            </Text>
            <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>
              Remove a task for employees
            </Text>
            <Button
              onPress={handleRemoveTask}
              title='Remove'
              color={Colors.light.buttonPrimary}
              width="100%"
            />
          </View>

          {/* Add Task Button */}
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <FontAwesome5
              name="plus-square"
              size={18}
              color="#4b5563"
              style={{ marginBottom: 6 }}
            />
            <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>
              Add Task
            </Text>
            <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>
              Add a new task for employees
            </Text>
            <Button
              onPress={handleAddTask}
              title='Add'
              color={Colors.light.buttonSecondary}
              width="100%"
            />
          </View>
        </View>
      </ScrollView>

      {/* Show Edit Modal */}
      {selectedTask && (
        <EditTaskModal
          visible={isEditModalVisible}
          onClose={() => setEditModalVisible(false)}
          task={selectedTask}
          onSave={handleSaveEditedTask}
        />
      )}

      {/* Show Add Task Modal */}
      <AddTaskModal
        visible={isAddModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleSaveNewTask}
      />

      <RemoveTaskModal
        visible={isRemoveModalVisible}
        tasks={taskList}
        onClose={() => setRemoveModalVisible(false)}
        onConfirm = {handleSaveRemovedTask}
      />

      
    </View>

    
  );
};

export default TaskManagerScreen;
