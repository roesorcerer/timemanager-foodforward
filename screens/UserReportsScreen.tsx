import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from 'expo-router';
import { format } from 'date-fns';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../constants/Theme';
import { TimeEntry } from '../models/TimeEntry'
import DateInput from '@/components/DateInput';
import EditEntryModal from './UserEditEntryModal';
import { fetchEntries } from '@/services/userHomeScreen/UserReportsService';


const userReportsPage = () => {

  const [entries, setEntries] = useState<any[]>([]);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 14);
    return date;
  });
  const [endDate, setEndDate] = useState(new Date());

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const [entryToEdit, setEntryToEdit] = useState<TimeEntry>({
    id: 123,
    isClockedIn: 0,
    approvalStatus: 'pending',
    clockIn: (new Date()).toISOString(),
    clockOut: (new Date()).toISOString(),
    description: '',
    userId: '', 
    duration: 0,
    createdAt: (new Date()).toISOString(),
    updatedAt: (new Date()).toISOString()
  });

  const userId = 'your-user-id'; // Replace with actual logic or prop

  useEffect(() =>  {
    const loadData = async () => {
      try {
        const result = await fetchEntries(startDate, endDate);
        setEntries(result);
      } catch (err) {
        console.log("error");
      } finally {
        console.log("hooray");
      }
    }

    loadData();
  }, [startDate, endDate]);



  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
  }
  const handleSaveEditModal = () => {
    setIsEditModalVisible(false);
  }
  
  const handleEditModalVisible = (item: TimeEntry) => {
    setEntryToEdit({
      clockIn: item.clockIn ?? (new Date()).toISOString(),
      clockOut: item.clockOut ?? (new Date()).toISOString(),
      description: item.description ?? '',
      userId: item.userId ?? '',
      duration: item.duration ?? 0,
      approvalStatus: item.approvalStatus ?? 'pending',
      id: item.id ?? '',
      isClockedIn: item.isClockedIn ?? 0,
      createdAt: item.createdAt ?? (new Date()).toISOString(),
      updatedAt: item.updatedAt ?? (new Date()).toISOString()
    });
    setIsEditModalVisible(true);

  }

  const renderItem = ({ item }: any) => {
    const clockIn = item.clockIn ? new Date(item.clockIn) : null;
    const clockOut = item.clockOut ? new Date(item.clockOut) : null;
    const tasks = item.tasks ? item.tasks.join(", ") : "no task selected";

    return (
      <View className="bg-white p-4 mb-3 rounded-lg shadow-md">

        <View className="flex-row justify-between items-center mb-2">
          <Text className="font-semibold text-gray-800">
            {clockOut ? format(clockOut, 'eeee, MMM d') : 'Ongoing Shift'}
          </Text>
        {item.status != "approved" && <Pressable 
          onPress={() => handleEditModalVisible(item)} 
          className="bg-blue-500 px-3 py-1 rounded-full"
        >
        <Text className="text-white text-sm font-medium">Edit</Text>
      </Pressable>
        }
        
      </View>
        <Text className="text-gray-600 text-sm">
          In: {clockIn ? format(clockIn, 'hh:mm a') : 'N/A'} | Out: {clockOut ? format(clockOut, 'hh:mm a') : 'N/A'}
        </Text>
        {item.duration && (
          <Text className="text-sm text-gray-700 mt-1">
            Duration: {(item.duration / 3600).toFixed(2)} hrs
          </Text>
        )}
        <Text className="text-sm text-gray-700 mt-1" >
            Tasks: {tasks}
        </Text>
        {item.description && (
          <Text className = "text-sm text-gray-700 mt-1">
              Description: {item.description}
          </Text>
        )}
        <Text className = "text-sm text-gray-700 mt-1">
          Status: {item.status == "approved" ? 
          <Text className="text-sm text-green-700 mt-1">
            Approved
          </Text> 
          : item.status == "rejected" ?
          <Text className="text-sm text-red-700 mt-1">
            Rejected
          </Text> 
          : item.status == "pending" ?
          <Text className="text-sm text-black-700 mt-1">
            Pending
          </Text> 
          :
          <Text>Status unkown, contact administrator</Text>

        }
        </Text>

      </View>
    );
  };

  return (
    <View className="flex-1 bg-[#eef3f9] px-4 py-6">
      <Text className="text-xl font-semibold text-gray-800 mb-4 text-center">Your Time Reports</Text>

        <DateInput
            label="Start Date"
            date={startDate}
            setDate={setStartDate}
        />
        <DateInput
            label="End Date"
            date={endDate}
            setDate={setEndDate}
        />


      {/* Entries List */}
      <FlatList
        data={entries}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text className="text-gray-500 text-center mt-10">
            No entries found in selected date range.
          </Text>
        }
      />
      
      <EditEntryModal
        visible={isEditModalVisible}
        onClose={handleCloseEditModal}
        onSave={handleSaveEditModal}
        entry={entryToEdit}
      >

      </EditEntryModal>


    </View>
  );
};

export default userReportsPage;
