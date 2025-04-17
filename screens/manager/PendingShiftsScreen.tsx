// screens/PendingShiftsScreen.tsx
import {View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Pressable} from 'react-native';
import React, { useState, useEffect } from 'react';
import Screen from '../../components/Screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../../constants/Theme';
import ApproveShiftModal from './ApproveShiftModal';
import RejectShiftModal from './RejectShiftModal';


import mockData from '../../json(manager)/data.json';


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
    <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
       <ScrollView>
      {/* Header */}
      <View className="mb-6">
        <Text className='text-2xl font-semibold text-gray-800 text-center'>
          Pending Shifts
        </Text>
      </View>


      {/* Loop through pending shifts and display each pending shift card */}
      <View className='bg-white rounded-lg px-5 py-5 mb-6 shadow-md'>
        <Text className='text-lg font-medium text-gray-800 mb-3'>Current Pending Shifts</Text>
        
        <View className="mt-[10px]">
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
            <View key={shift.id} className="my-2 px-4 py-3 rounded-[25px] border-2 border-[#f4eef9] bg-[#f9f4ee] shadow-md">
            {/* Employee Info */}
            <View className="flex-row items-center mb-2.5">
              <FontAwesome5 name="user-circle" size={26} color="#515151" />
              <Text className="text-[20px] text-[#515151] font-[FiraSansExtraCondensed] ml-3">
                {employee ? employee.name : 'Unknown'}
              </Text>
            </View>
         
         
      {/* Approve and Reject Buttons */}
      <View className="flex-row justify-center mb-2">
      {/* Approve button that triggers the handleAcceptShift function */}
      <TouchableOpacity className="bg-[#cde4b3] rounded-full py-1 px-3 mr-2" onPress={() => handleAcceptShift(shift)}>
        <Text className="text-sm font-light font-[SourceSansPro] text-black">Approve</Text>
      </TouchableOpacity>


      {/* Reject button that triggers the handleRejectShift function */}
      <TouchableOpacity className="bg-[#f4a3a3] rounded-full py-1 px-3" onPress={() => handleRejectShift(shift)}>
        <Text className="text-sm font-light font-[SourceSansPro] text-black">Reject</Text>
      </TouchableOpacity>
      </View>
         
            {/* Shift Details */}
            <View className="mt-2" >


              <View className="flex-row items-center mb-1">
                <FontAwesome5 name="calendar" size={12} color="#030303" />
                <Text className="ml-2 text-xs font-light font-[Martel] text-[#030303]">
                {new Date(shift.clock_out_time).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </Text>
            </View>
              <View className="flex-row items-center mb-1">
                <FontAwesome5 name="clock" size={13} color="#030303" />
                <Text className="ml-2 text-xs font-light font-[Martel] text-[#030303]" >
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
         
              <View className="flex-row items-center mb-1" >
                <FontAwesome5 name="tasks" size={13} color="#030303" />
                <Text className="ml-2 text-xs font-light font-[Martel] text-[#030303]">Task(s): {taskNames}</Text>
              </View>
         
              <View className="flex-row items-center mb-1" >
                <FontAwesome5 name="info-circle" size={13} color="#030303" />
                <Text className="ml-2 text-xs font-light font-[Martel] text-[#030303]">Desc: {shift.description}</Text>
              </View>
            </View>
          </View>
          );
        })}
        </View>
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
    </View>
  );
};






export default PendingShiftsScreen;
