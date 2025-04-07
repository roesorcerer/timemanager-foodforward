// screens/PendingShiftsScreen.tsx
import {View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Pressable} from 'react-native';
import React, { useState, useEffect } from 'react';
import Screen from '../components/Screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';
import ApproveShiftModal from './ApproveShiftModal';
import RejectShiftModal from './RejectShiftModal';

import mockData from '../json(manager)/data.json';

const shifts_async = 'shifts_data';


//Strict type sctruture for data
interface Shift {
  id: number;
  employee_id: number;
  clock_in_time: string;
  clock_out_time: string;
  tasks: number[];
  description: string;
  status: string;
}  

//Calculation for the amount of hours worked during the specific shift
const calculateShiftHours = (clockIn: string, clockOut: string) => {
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / 3600000);
};

const PendingShiftsScreen = () => {
  const [actionType, setActionType] = useState('approve');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  

  
  //Variable that stores the selected shift
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);

  // Varibale that controls visibility of the Accept Modal
  const [isAcceptModalVisible, setIsAcceptModalVisible] = useState(false);

   // Varibale that controls visibility of the Reject Modal
   const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);

  // Handle shift acceptance
  const handleAcceptShift = (shift: Shift) => {
    setSelectedShift(shift); // Store the shift data of the shift that the manager is trying to approve
    setIsAcceptModalVisible(true); // Open the AcceptShiftModal
  };


  // Handle shift rejection
  const handleRejectShift = (shift: Shift) => {
    setSelectedShift(shift); // Store the shift data of the shift that the manager is trying to approve
    setIsRejectModalVisible(true); // Open the RejectShiftModal
  };

  

  // Load data into AsyncStorage on app startup 
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Always load data from mockData
        await AsyncStorage.setItem(shifts_async, JSON.stringify(mockData)); // Refresh AsyncStorage to ensure you always use the updated data 
        setPendingShifts(
          mockData.shifts.filter((shift) => shift.status == 'pending')
        );
      } catch (error) {
        console.error('Cannot initialize data:', error);
      }
    };

    initializeData();
  }, []);


  return (
    <Screen>
       {/* Main Card */}
       {/* App Title */}
      <View style={styles.appTitleContainer}>
        <Text style={styles.appTitle}>FoodForward</Text>
      </View>

      {/* Loop through pending shifts and display each pending shift card */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.listContainer}>
        {pendingShifts.map((shift) => {
          const employee = mockData.employees.find(
            (employee) => employee.id == shift.employee_id
          );
          const taskNames = shift.tasks
            .map((taskId) =>
              mockData.tasks.find((task) => task.id == taskId)?.name
            )
            .join(', ');

          return (
            <View key={shift.id} style={styles.card}>
            {/* Employee Info */}
            <View style={styles.employeeContainer}>
              <FontAwesome5 name="user-circle" size={26} color="#515151" />
              <Text style={styles.employeeName}>
                {employee ? employee.name : 'Unknown'}
              </Text>
            </View>
          
            {/* Approve and Reject Buttons */}
            <View style={styles.buttonRow}>
              {/* Approve button that triggers the handleAcceptShift function */}
              <TouchableOpacity style={styles.approveButton} onPress={() => handleAcceptShift(shift)}>
                <Text style={styles.buttonText}>Approve</Text>
              </TouchableOpacity>
              {/* Reject button that triggers the handleRejectShift function */}
              <TouchableOpacity style={styles.rejectButton} onPress={() => handleRejectShift(shift)}>
                <Text style={styles.buttonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          
            {/* Shift Details */}
            <View style={styles.detailsContainer}>

              <View style={styles.detailRow}>
                <FontAwesome5 name="calendar" size={12} color="#030303" />
                <Text style={styles.detailText}>
                {new Date(shift.clock_out_time).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </Text>
            </View>
              <View style={styles.detailRow}>
                <FontAwesome5 name="clock" size={13} color="#030303" />
                <Text style={styles.detailText}>
                  {new Date(shift.clock_in_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'UTC'
                  })}{' '}
                  -{' '}
                  {new Date(shift.clock_out_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'UTC'
                  })}
                  {` (${calculateShiftHours(shift.clock_in_time, shift.clock_out_time)} hr)`}
                </Text>
              </View>
          
              <View style={styles.detailRow}>
                <FontAwesome5 name="tasks" size={13} color="#030303" />
                <Text style={styles.detailText}>Task(s): {taskNames}</Text>
              </View>
          
              <View style={styles.detailRow}>
                <FontAwesome5 name="info-circle" size={13} color="#030303" />
                <Text style={styles.detailText}>Desc: {shift.description}</Text>
              </View>
            </View>
          </View>
          );
        })}
      </View>
      </ScrollView>

      {/* Display the Approve Screen*/}
      {selectedShift && (
        <ApproveShiftModal
          visible={isAcceptModalVisible} // Modal Visibility
          onClose={() => setIsAcceptModalVisible(false)} // Function to close the modal
          employeeName={mockData.employees.find(employee => employee.id == selectedShift.employee_id)?.name || 'Unknown'} // Get the employee name
          shiftDetails={{ // Shift details whcih will be displayed in the accept modal
            clockInTime: new Date(selectedShift.clock_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
            clockOutTime: new Date(selectedShift.clock_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
            clockOutDate: new Date(selectedShift.clock_out_time).toLocaleDateString('en-US', {month: 'long', day: 'numeric', 
              year: 'numeric' 
            }),
            tasks: selectedShift.tasks.map(taskId => mockData.tasks.find(task => task.id == taskId)?.name).join(', ') || '',
            description: selectedShift.description || '',
          }}
        />
      )}

        {/* Display the Reject Screen*/}
        {selectedShift && (
      <RejectShiftModal
        visible={isRejectModalVisible} // Modal Visibility
        onClose={() => setIsRejectModalVisible(false)} // Function to close the modal
        employeeName={mockData.employees.find(employee => employee.id == selectedShift.employee_id)?.name || 'Unknown'} // Get the employee name
        shiftDetails={{ // Shift details whcih will be displayed in the accept modal
          clockInTime: new Date(selectedShift.clock_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
          clockOutTime: new Date(selectedShift.clock_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
          clockOutDate: new Date(selectedShift.clock_out_time).toLocaleDateString('en-US', {month: 'long', day: 'numeric', 
            year: 'numeric' 
          }),
          tasks: selectedShift.tasks.map(taskId => mockData.tasks.find(task => task.id == taskId)?.name).join(', ') || '',
          description: selectedShift.description || '',
        }}
      />
    )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  appTitle: {
    fontSize: 36,
    fontWeight: Fonts.weightBold,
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
  approveButton: {
    backgroundColor: '#cde4b3',
    borderRadius: 25,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 8,
  },
  buttonText: {
    fontSize: 14,
    fontFamily: 'Source Sans Pro',
    fontWeight: '300',
    color: '#000',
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
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 12,
    fontFamily: 'Martel',
    fontWeight: '300',
    color: '#030303',
  },
  detailsContainer: {
    marginTop: 8,
  },
  employeeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  employeeName: {
    fontSize: 20,
    color: '#515151',
    fontFamily: 'Fira Sans Extra Condensed',
    marginLeft: 12, 
  },

  listContainer: {
    marginTop: 10,
  },
  rejectButton: {
    backgroundColor: '#f4a3a3',
    borderRadius: 25,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  scrollContainer: {
    paddingBottom: 20,
  },
});


export default PendingShiftsScreen;
