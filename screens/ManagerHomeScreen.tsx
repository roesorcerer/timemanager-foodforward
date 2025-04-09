import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../components/Screen';
import { TimeEntry } from '../models/TimeEntry';
import { User } from '../models/Users';

const ManagerHomeScreen = () => {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [entries, setEntries] = useState<TimeEntry[]>([]);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await fetch('http://10.41.25.237:3000/users');
        const timeRes = await fetch('http://10.140.7.138:3000/time/entries');
        const usersData = await userRes.json();
        const timeData = await timeRes.json();

        setUsers(usersData.users || []);
        setEntries(timeData.entries || []);
      } catch (err) {
        console.error('Failed to fetch manager data:', err);
      }
    };

    fetchData();
  }, []);

  const recentShifts = entries
  .filter((entry: TimeEntry) => entry.clockOut)
  .sort((a: TimeEntry, b: TimeEntry) => {
    const aTime = new Date(a.clockOut ?? '').getTime();
    const bTime = new Date(b.clockOut ?? '').getTime();
    return bTime - aTime;
  })
  .slice(0, 3)
  .map((entry: TimeEntry) => {
    const user = users.find((u: User) => u.id.toString() === entry.userId.toString());
    return {
      id: entry.shiftId ?? `${entry.userId}-${entry.clockIn}`,
      name: user?.name ?? 'Unknown',
      duration: entry.duration ?? 0,
      userId: entry.userId,
    };
  });


  return (
    <Screen>
      <ScrollView className="flex-1 bg-[#eef3f9] px-4 py-6">
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-semibold text-gray-800 text-center">FoodForward Manager</Text>
          <Text className="text-center text-gray-600 mt-1">
            Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>

        {/* Recent Shifts */}
        <View className="bg-white rounded-lg px-5 py-4 mb-6 shadow-md">
          <Text className="text-lg font-medium text-gray-800 mb-1">Recent Shifts Worked</Text>
          <Text className="text-sm text-gray-600 mb-4">Employees Recently Clocked In & Out</Text>

          {recentShifts.map(shift => (
            <View key={shift.id} className="flex-row items-center py-3 border-b border-gray-200">
              <FontAwesome5 name="user-circle" size={36} color="#4b5563" className="mr-3" />

              <View className="flex-1">
                <Text className="font-bold text-gray-800">{shift.name}</Text>
                <Text className="text-sm text-gray-600">
                  Duration: {(shift.duration / 60).toFixed(1)} mins
                </Text>
              </View>

              <TouchableOpacity className="bg-gray-200 p-2 rounded-md">
                <FontAwesome5 name="calendar-check" size={14} color="#4b5563" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Approvals Section */}
        <TouchableOpacity
          className="bg-green-600 py-3 rounded-lg items-center mb-6"
          onPress={() => router.push('/pending')}
        >
          <Text className="text-white font-medium">Go to Approvals</Text>
        </TouchableOpacity>

        {/* Management Cards */}
        <Text className="text-lg font-medium text-gray-800 mb-3">Management Tools</Text>

        <View className="flex-row space-x-3 mb-3">
          {/* Manage Tasks */}
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <View className="items-center mb-2">
              <View className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center mb-2">
                <FontAwesome5 name="tasks" size={16} color="#fff" />
              </View>
              <Text className="font-bold text-gray-800 text-center" numberOfLines={2}>Manage Tasks</Text>
            </View>
            <TouchableOpacity
              className="bg-[#3b82f6] py-2 rounded-lg items-center mt-2"
              onPress={() => router.push('/pending')}
            >
              <Text className="text-white text-xs font-medium">Open</Text>
            </TouchableOpacity>
          </View>

          {/* Manage Employees */}
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <View className="items-center mb-2">
              <View className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center mb-2">
                <FontAwesome5 name="user-cog" size={16} color="#fff" />
              </View>
              <Text className="font-bold text-gray-800 text-center" numberOfLines={2}>Manage Employees</Text>
            </View>
            <TouchableOpacity
              className="bg-[#3b82f6] py-2 rounded-lg items-center mt-2"
              onPress={() => router.push('/pending')}
            >
              <Text className="text-white text-xs font-medium">Open</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
};

export default ManagerHomeScreen;
