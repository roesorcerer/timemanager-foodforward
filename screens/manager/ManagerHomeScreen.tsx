import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Colors, GlobalStyles, Fonts } from '../../constants/Theme';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../../components/Screen';
import { TimeEntry } from '../../models/TimeEntry';
import { User } from '../../models/Users';
import Button from '../../components/Button';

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
  .filter((entry: TimeEntry) => entry.clockOut)
  .sort((a: TimeEntry, b: TimeEntry) => {
    const aTime = new Date(a.clockOut ?? '').getTime();
    const bTime = new Date(b.clockOut ?? '').getTime();
    return bTime - aTime;
  })
  .slice(0, 3)
  .map((entry: TimeEntry) => {
    const user = users.find((u: User) => u.id?.toString() === entry.userId.toString());
    return {
      name: user?.name ?? 'Unknown',
      duration: entry.duration ?? 0,
      userId: entry.userId,
    };
  });


  return (
    <View className='flex-1 bg-[#eef3f9] px-4 py-6'>
      <ScrollView>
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
            <View  className="flex-row items-center py-3 border-b border-gray-200">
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

        {/* Currenty Clocked-In */}
        <View className="bg-white rounded-lg px-5 py-4 mb-6 shadow-md">
          <Text className="text-lg font-medium text-gray-800 mb-1">Currently Clocked-In</Text>
          <Text className="text-sm text-gray-600 mb-4">Employees who are currently clocked-in</Text>

          {/*PLACEHOLDER: Will be replaced with a map of employees clocked in*/}
          {recentShifts.map(shift => (
            <View  className="flex-row items-center py-3 border-b border-gray-200">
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

       
        <View className="mb-6">
          {/* First Row: Mange Tasks & Manage Employees*/}
          <View className="flex-row space-x-3 mb-3">
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <FontAwesome5
              name="tasks"
              size={18}
              color="#4b5563"
              style={{ marginBottom: 6 }}
            />
            <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>
              Manage Tasks
            </Text>
            <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>
              Modfiy the current task list
            </Text>
            <Button
              onPress={() => router.push('/tasks')}
              title='Tasks'
              color={Colors.light.buttonPrimary}
              width="100%"
            />
          </View>
    

          {/* Manage Users Box */}
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <FontAwesome5
              name="user-cog"
              size={18}
              color="#4b5563"
              style={{ marginBottom: 6 }}
            />
            <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>
              Manage Employees
            </Text>
            <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>
              Register or Remove employees
            </Text>
            <Button
              onPress={() => router.push('/listemployee')}
              title='Add/Remove Employees'
              color={Colors.light.buttonSecondary}
              width="100%"
            />
          </View>
        </View>

          {/* Second Row: Pending Shifts */}
          <View className="flex-1 bg-white rounded-lg px-3 py-4 shadow-md">
            <FontAwesome5
              name="user-cog"
              size={18}
              color="#4b5563"
              style={{ marginBottom: 6 }}
            />
            <Text className="font-bold text-gray-800 mb-1" numberOfLines={1}>
              Approve Shifts
            </Text>
            <Text className='text-xs text-gray-600 mb-2' numberOfLines={2}>
              Approve or reject current pending shifts
            </Text>
            <Button
              onPress={() => router.push('/pending')}
              title='Pending Shifts'
              color={Colors.light.buttonSecondary}
              width="100%"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ManagerHomeScreen;
