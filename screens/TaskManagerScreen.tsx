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

        <View style={styles.listContainer}>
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


const styles = StyleSheet.create({
  appTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.light.text,
    fontFamily: Fonts.primary,
    lineHeight: 100,
  },
  appTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  card: {
    marginVertical: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9f4ee',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#f4eef9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 15,
    fontFamily: 'Martel',
    fontWeight: '300',
    color: '#030303',
  },

  nameText: {
    marginLeft: 8,
    fontSize: 200,
    fontFamily: 'Martel',
    fontWeight: '300',
    color: '#030303',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 20,
    marginHorizontal: 10,
  },
  editButton: {
    fontSize: 50,
    backgroundColor: '#b3cde4',
    borderRadius: 25,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  addButton: {
    fontSize: 20,
    backgroundColor: '#cde4b3',
    borderRadius: 25,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  buttonText: {
    fontSize: 14,
    fontFamily: 'Source Sans Pro',
    fontWeight: '300',
    color: '#000',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  listContainer: {
    marginTop: 10,
  },
  detailsContainer: {
    marginTop: 8,
  },

  taskTitleText: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Martel',
    color: '#222',
    marginBottom: 6,
  },

  employeeContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 10,
  },
  employeeName: {
    fontSize: 20,
    color: '#515151',
    fontFamily: 'Fira Sans Extra Condensed',
    marginLeft: 12,
    marginBottom: 15,
  },


});

export default TaskManagerScreen;
