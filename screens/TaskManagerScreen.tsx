// screens/TaskManagerScreen.tsx
import {View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Pressable} from 'react-native';
import React, { useState, useEffect } from 'react';
import Screen from '../components/Screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';
import Button from '../components/Button'


import mockData from '../json(manager)/data.json';

// Key which is used to access AsyncStorage
const tasks_async = 'tasks_data';

interface Task {
  id: number;
  name: string;
  description: string;
}

const handleEditTask = () => {
  // Will add functionality
};

const handleAddTask = () => {
  // Will Add Functionality
};


const TaskManagerScreen = () => {

    // Keeps track of all tasks
    const [taskList, setTasks] = useState<Task[]>([]);


  useEffect(() => {
    const initializeData = async () => {
      try {
        // Reset AsyncStorage with mock data on each app start (testing purposes)
        await AsyncStorage.setItem(tasks_async, JSON.stringify(mockData));
        
        // Load initialized data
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

      <View className='bg-white rounded-lg px-5 py-5 mb-6 shadow-md'>
        <Text className='text-lg font-medium text-gray-800 mb-3'>Task List</Text>

        <View className="mt-[10px]">
  {taskList.map((task) => (
    <View key={task.id} className="my-2 px-4 py-3 rounded-[25px] border-2 border-[#f4eef9] bg-[#f9f4ee] shadow-md">
      <Text className="text-lg font-semibold text-gray-800 text-center">{task.name}</Text>
      <Text className="text-sm text-gray-600 text-center">{task.description}</Text>
    </View>
  ))}

</View>
      </View>


      <View className="flex-row space-x-3 mb-6">
        {/* Edit Existing Task Button */}
        <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
          <FontAwesome5
            name="file-alt"
            size={18}
            color="#4b5563"
            style={{ marginBottom: 6 }}
          />
          <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>Edit Task</Text>
          <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>Modify an existing task</Text>
          <Button
            onPress={handleEditTask}
            title='Edit'
            color={Colors.light.buttonPrimary}
            width="100%"
          />
        </View>

        {/* Add New Task Button */}
        <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
          <FontAwesome5
            name="calendar-alt"
            size={18}
            color="#4b5563"
            style={{ marginBottom: 6 }}
          />
          <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>Add Task</Text>
          <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>Add a new employee task</Text>
          <Button
            onPress={handleAddTask}
            title='Add'
            color={Colors.light.buttonSecondary}
            width="100%"
          />
        </View>
      </View>




      </ScrollView>
    </View>
  );
};



export default TaskManagerScreen;
