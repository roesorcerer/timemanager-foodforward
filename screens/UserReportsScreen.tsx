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
    try {
      const data = await TimeEntryService.getUserEntries(1);

      const filtered = data.entries.filter((entry: any) => {
        const entryDate = new Date(entry.clockOut || entry.timestamp);
        return (
          entry.userId?.toString() === userId &&
          entryDate >= startDate &&
          entryDate <= endDate
        );
      });

      const sorted = filtered.sort((a: TimeEntry, b: TimeEntry) =>
        new Date(b.clockOut || b.clockIn).getTime() -
        new Date(a.clockOut || a.clockIn).getTime()
      );

      setEntries(sorted);
    } catch (error) {
      console.error('Failed to fetch entries:', error);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [startDate, endDate]);

  const renderItem = ({ item }: any) => {
    const clockIn = item.clockIn ? new Date(item.clockIn) : null;
    const clockOut = item.clockOut ? new Date(item.clockOut) : null;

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
