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
  // State for storing tasks
  const [tasks, setTasks] = useState([]);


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
    <Screen>
        {/* Screen Title */}
        <View style={styles.appTitleContainer}>
          <Text style={styles.appTitle}>Task Manager</Text>
        </View>

        {/* Action Buttons */}
          <View className='flex flex-row justify-center space-x-4 my-4'>
  
              <Button 
              onPress={handleEditTask}
              title={'Edit Task' }
              color={'#537692'}
              ></Button>

            <Button
            onPress={handleAddTask}
            title='Add Task'
            color={'#925356'}
            ></Button>
        </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
      

        {/* Tasks List */}
        <View style={styles.listContainer}>
          {tasks.map((task: Task) => (
            <View key={task.id} style={styles.card}>
              {/* Task Details */}
              <View style={styles.employeeContainer}>
                  <Text style={styles.employeeName}>{task.name}</Text>
                <View style={styles.detailRow}>
                  <FontAwesome5 name="file-alt" size={16} color={Colors.light.text} />
                  <Text style={styles.detailText}>{task.description}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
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
