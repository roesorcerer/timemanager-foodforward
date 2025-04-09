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


// Key which is used to access AsyncStorage
const shifts_async = 'shifts_data';


// Strict type sctruture that describes how a shift object is structured
// Shift is found in data.json (placeholder, will be replaced by actual database)
interface Shift {
  id: number;
  employee_id: number;
  clock_in_time: string;
  clock_out_time: string;
  tasks: number[];
  description: string;
  status: string;
}  


// Function for determining how many hours were worked in a shift
const calculateShiftHours = (clockIn: string, clockOut: string) => {
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / 3600000);
};


const PendingShiftsScreen = () => {
 
  // Keeps track of all the pending shifts that need reveiw
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
   
  //Variable that stores the selected shift
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);


  // Variable to control Accept Modal Visibility
  const [isAcceptModalVisible, setIsAcceptModalVisible] = useState(false);
 
  // Variable to control Reject Modal Visibility
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);
 
  //Functions for changing pending shift status depending on whether it has been approved or rejected
  /**************************************************************************************************/
  // Function that is called when a shift is approved
  const approveShift = async () => {
    if (selectedShift) {
        try {
            // Grabs existing data from storage
            const shiftsData = await AsyncStorage.getItem(shifts_async);
            let shifts = shiftsData ? JSON.parse(shiftsData).shifts : [];
 
            // Change the selected shift's status to "approved"
            shifts = shifts.map((shift: Shift) => {
                if (shift.id == selectedShift.id) {
                    return { ...shift, status: 'approved' };
                }
                return shift;
            });
 
            //Save the updated data back into storage
            await AsyncStorage.setItem(
              shifts_async,
              JSON.stringify({
                ...(shiftsData ? JSON.parse(shiftsData) : {}), shifts,
              })
            );
 
            // Removed the approved shift from the list shown on screen
            setPendingShifts(pendingShifts.filter((shift) => shift.id !== selectedShift.id));
 
            // Close the modal and clear the selected shift
            setSelectedShift(null);
            setIsAcceptModalVisible(false);
        } catch (error) {
            console.error('Error updating shift status:', error);
        }
    }
  };


  // Function that is called when a shift is rejected
  const rejectShift = async () => {
    if (selectedShift) {
        try {
            // Grabs existing data from storage
            const shiftsData = await AsyncStorage.getItem(shifts_async);
            let shifts = shiftsData ? JSON.parse(shiftsData).shifts : [];
 
            // Change the selected shift's status to "rejected"
            shifts = shifts.map((shift: Shift) => {
                if (shift.id == selectedShift.id) {
                    return { ...shift, status: 'rejected' };
                }
                return shift;
            });
 
            //Save the updated data back into storage
            await AsyncStorage.setItem(
              shifts_async,
              JSON.stringify({
                ...(shiftsData ? JSON.parse(shiftsData) : {}), shifts,
              })
            );
 
            // Removed the approved shift from the list shown on screen
            setPendingShifts(pendingShifts.filter((shift) => shift.id !== selectedShift.id));
 
            // Close the modal and clear the selected shift
            setSelectedShift(null);
            setIsRejectModalVisible(false);
        } catch (error) {
            console.error('Error updating shift status:', error);
        }
    }
  };
 /**************************************************************************************************/


    // Runs just once when the screen loads to setup the data
    useEffect(() => {
      const initializeData = async () => {
          try {
              // Resets the AsyncStorage shifts with mock data from data.json every time the app starts (for testing purposes)
              await AsyncStorage.setItem(shifts_async, JSON.stringify(mockData));
 
              // Load the reset data back (for testing purposes)
              const shiftsData = await AsyncStorage.getItem(shifts_async);
              if (shiftsData) {
                  const parsedData = JSON.parse(shiftsData);
                  // Only keep the shifts which are "pending" (filter)
                  setPendingShifts(
                      parsedData.shifts.filter((shift: Shift) => shift.status == 'pending')
                  );
              }
          } catch (error) {
              console.error('Cannot initialize data:', error);
          }
      };
 
      initializeData();
  }, []);




   
    // Opens "Approve" Modal when manager presses the button
    const handleAcceptShift = (shift: Shift) => {
      setSelectedShift(shift); // Store the shift data of the shift that the manager is trying to approve
      setIsAcceptModalVisible(true); // Open the AcceptShiftModal
    };
 
 
    // Opens "Reject" Modal when manager presses the button
    const handleRejectShift = (shift: Shift) => {
      setSelectedShift(shift); // Store the shift data of the shift that the manager is trying to approve
      setIsRejectModalVisible(true); // Open the RejectShiftModal
    };




 






  return (
    <Screen>
       {/* Main Card */}
       {/* App Title */}
      <View style={styles.appTitleContainer}>
        <Text style={styles.appTitle}>Pending Shifts</Text>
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


      {/* Display the Approve Modal*/}
      {selectedShift && (
        <ApproveShiftModal
          visible={isAcceptModalVisible}
          onClose={() => setIsAcceptModalVisible(false)} // Function to close the modal
          employeeName={mockData.employees.find(employee => employee.id == selectedShift.employee_id)?.name || 'Unknown'} // Get the employee name
          shiftDetails={{ // Shift details whcih will be displayed in the accept modal
          clockInTime: new Date(selectedShift.clock_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
          clockOutTime: new Date(selectedShift.clock_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
          clockOutDate: new Date(selectedShift.clock_out_time).toLocaleDateString('en-US', {
              month: 'long', day: 'numeric',
              year: 'numeric'
          }),
          tasks: selectedShift.tasks.map(taskId => mockData.tasks.find(task => task.id == taskId)?.name).join(', ') || '',
          description: selectedShift.description || '',
      }}
      onAccept={approveShift} // Pass the approveShift function
/>
      )}


        {/* Display the Reject Modal*/}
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


        onReject={rejectShift} // Pass the approveShift function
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
