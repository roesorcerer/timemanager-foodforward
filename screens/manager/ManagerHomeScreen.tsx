import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../../components/Screen';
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
    <View style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Welcome Manager! 👋</Text>
          <Text style={styles.headerSubtitle}>Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        </View>

        {/* Recent Shifts Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Shifts Worked</Text>
          <Text style={styles.cardSubtext}>Employees Recently Clocked In & Out</Text>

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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9',
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 8,
  },
  cardSubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  progressBar: {
    height: 10,
    backgroundColor: '#e5e7eb',
    borderRadius: 5,
    marginVertical: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1d3f58',
    borderRadius: 5,
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'right',
  },
  activeTracking: {
    marginBottom: 16,
  },
  activeTrackingText: {
    textAlign: 'center',
    backgroundColor: '#e0f9e7',
    padding: 8,
    borderRadius: 8,
    fontWeight: '500',
  },
  clockedInTime: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  clockButtonContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  clockButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  clockButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  actionIcon: {
    marginBottom: 6,
  },
  actionTitle: {
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
});

export default ManagerHomeScreen;
