import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from 'expo-router';
import { format } from 'date-fns';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../constants/Theme';
import { TimeEntry, TimeEntryService } from '@/services/TimeEntry';
import DateInput from '@/components/DateInput';


const userReportsPage = () => {
  const [entries, setEntries] = useState<any[]>([]);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 14);
    return date;
  });
  const [endDate, setEndDate] = useState(new Date());

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const userId = 'your-user-id'; // Replace with actual logic or prop

  const fetchEntries = async () => {

      setEntries([
        {
          "shiftId": "1ac3f543-cdce-46be-9db1-93be8be3b410",
          "userId": "u4plnAEc2VP3L2gzKQhIBlmgIvv1",
          "type": "clock-in",
          "timestamp": "2025-04-08T00:57:53.470Z",
          "clockIn": "2025-04-08T00:57:53.470Z",
          "clockOut": "2025-04-08T00:58:09.684Z",
          "duration": 120,
          "tasks": ["bruh"],
          "description": "my descriptio"
        },
        {
          "shiftId": "a3abff98-071c-4dc4-8b08-04cdf6c97780",
          "userId": "u4plnAEc2VP3L2gzKQhIBlmgIvv1",
          "type": "clock-in",
          "timestamp": "2025-04-08T01:55:17.147Z",
          "clockIn": "2025-04-08T01:55:17.147Z",
          "clockOut": "2025-04-08T01:55:18.979Z",
          "duration": 3600,
          "tasks": [],
          "description": "na"
        },
        {
          "shiftId": "06605d3f-7f69-43ff-83fd-35801992f9f9",
          "userId": "u4plnAEc2VP3L2gzKQhIBlmgIvv1",
          "type": "clock-in",
          "timestamp": "2025-04-08T01:55:19.773Z",
          "clockIn": "2025-04-08T01:55:19.773Z",
          "clockOut": "2025-04-08T01:55:21.334Z",
          "duration": 3600,
          "tasks": ["cooking", "cleaning"],
          "description": ""
        }
      ]);

  };

  useEffect(() => {
    fetchEntries();
  }, [startDate, endDate]);

  const renderItem = ({ item }: any) => {
    const clockIn = item.clockIn ? new Date(item.clockIn) : null;
    const clockOut = item.clockOut ? new Date(item.clockOut) : null;
    const tasks = item.tasks ? item.tasks.join(", ") : "no task selected";

    return (
      <View className="bg-white p-4 mb-3 rounded-lg shadow-md">
        <Text className="font-semibold text-gray-800">
          {clockOut ? format(clockOut, 'eeee, MMM d') : 'Ongoing Shift'}
        </Text>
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
    </View>
  );
};

export default userReportsPage;
