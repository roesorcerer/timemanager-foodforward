import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../../components/Screen';
import Button from '../../components/Button';
import { TimeEntry } from '../../models/TimeEntry';
import { User } from '../../models/Users';

const ManagerHomeScreen = () => {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [entries, setEntries] = useState<TimeEntry[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await fetch('http://10.41.25.234:3000/users');
        const timeRes = await fetch('http://10.41.25.234:3000/time/entries');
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
    .filter((e) => e.clockOut)
    .sort((a, b) => new Date(b.clockOut!).getTime() - new Date(a.clockOut!).getTime())
    .slice(0, 3)
    .map((entry) => {
      const u = users.find((u) => u.id?.toString() === entry.userId.toString());
      return { name: u?.name ?? 'Unknown', duration: entry.duration ?? 0 };
    });

  return (
    <View className="flex-1 bg-[#eef3f9] px-4 py-6">
      <ScrollView>

        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-semibold text-gray-800 text-center">
            Welcome Manager! 👋
          </Text>
          <Text className="text-sm text-gray-600 text-center mt-1">
            Today is{' '}
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Recent Shifts Card */}
        <View className="bg-white rounded-lg px-5 py-4 mb-6 shadow-md">
          <Text className="text-lg font-medium text-gray-800 mb-1">
            Recent Shifts Worked
          </Text>
          <Text className="text-sm text-gray-600 mb-4">
            Employees Recently Clocked In & Out
          </Text>
          {recentShifts.map((shift, i) => (
            <View
              key={i}
              className="flex-row items-center py-3 border-b border-gray-200"
            >
              <FontAwesome5
                name="user-circle"
                size={36}
                color="#4b5563"
                className="mr-3"
              />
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

        {/* Currently Clocked‑In (placeholder) */}
        <View className="bg-white rounded-lg px-5 py-4 mb-6 shadow-md">
          <Text className="text-lg font-medium text-gray-800 mb-1">
            Currently Clocked‑In
          </Text>
          <Text className="text-sm text-gray-600 mb-4">
            Employees who are currently clocked‑in
          </Text>
          {recentShifts.map((shift, i) => (
            <View
              key={i}
              className="flex-row items-center py-3 border-b border-gray-200"
            >
              <FontAwesome5
                name="user-circle"
                size={36}
                color="#4b5563"
                className="mr-3"
              />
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

        {/* Action Cards */}
        <View className="space-y-3 mb-6">

          {/* Row 1 */}
          <View className="flex-row space-x-3">
            <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
              <FontAwesome5
                name="tasks"
                size={18}
                color="#4b5563"
                className="mb-2"
              />
              <Text className="font-bold text-gray-800 mb-1">Manage Tasks</Text>
              <Text className="text-xs text-gray-600 mb-3">
                Modify the current task list
              </Text>
              <Button onPress={() => router.push('/tasks')} title="Tasks" />
            </View>

            <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
              <FontAwesome5
                name="user-cog"
                size={18}
                color="#4b5563"
                className="mb-2"
              />
              <Text className="font-bold text-gray-800 mb-1">
                Manage Employees
              </Text>
              <Text className="text-xs text-gray-600 mb-3">
                Register or remove employees
              </Text>
              <Button onPress={() => router.push('/listemployee')} title="Staff" />
            </View>
          </View>

          {/* Row 2 */}
          <View className="bg-white rounded-lg px-3 py-4 shadow-md">
            <FontAwesome5
              name="calendar-check"
              size={18}
              color="#4b5563"
              className="mb-2"
            />
            <Text className="font-bold text-gray-800 mb-1">Approve Shifts</Text>
            <Text className="text-xs text-gray-600 mb-3">
              Approve or reject pending shifts
            </Text>
            <Button onPress={() => router.push('/pending')} title="Pending" />
          </View>

        </View>
      </ScrollView>
    </View>
  );
};

export default ManagerHomeScreen;
