import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Share
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../../components/Screen';
import Button from '../../components/Button';
import { TimeEntry } from '../../models/TimeEntry';
import { User } from '../../models/Users';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';

const ManagerHomeScreen = () => {
  const router = useRouter();
  const {
    latestCompletedEntries,
    mostRecentActivity,
    generateCSVReport,
    loading,
    error,
  } = useAdminDashboard();


  //for later when we do reports 
  const handleExportReport = async () => {
    const csv = generateCSVReport();
    try {
      await Share.share({
        message: 'Time Report',
        url: '',
        title: 'Exported Time Report',
      });
      console.log(csv); // Just for now — replace with FileSystem write or backend attachment
    } catch (err) {
      console.error('Error sharing report:', err);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Welcome Manager! 👋</Text>
          <Text style={styles.headerSubtitle}>
            Today is{' '}
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Latest Shifts */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Latest Completed Shifts</Text>
          <Text style={styles.cardSubtitle}>Last 3 shifts clocked out</Text>
          {latestCompletedEntries.map((shift, i) => (
              <View key={i} style={styles.shiftRow}>
                <FontAwesome5 name="user-circle" size={36} color="#4b5563" />
                <View style={styles.shiftInfo}>
                  <Text style={styles.shiftName}>{shift.userName}</Text>
                  <Text style={styles.shiftDetail}>
                    Duration: {(shift.duration ?? 0 / 60).toFixed(1)} mins
                  </Text>
                  <Text style={styles.shiftDetail}>
                    Task: {shift.taskId || '—'}
                  </Text>
                </View>
              </View>
            ))}

        </View>



      {/* Most Recent Activity */}
      {mostRecentActivity && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Most Recent Shift Activity</Text>
          <Text style={styles.cardSubtitle}>
            Updated At: {new Date(mostRecentActivity.updatedAt).toLocaleString()}
          </Text>
          <Text style={styles.cardText}>
            Name: {mostRecentActivity.userName}
            {'\n'}
            Task: {mostRecentActivity.taskId || '—'}
            {'\n'}
            Duration: {(mostRecentActivity.duration ?? 0 / 60).toFixed(1)} mins
          </Text>
        </View>
      )}


        {/* Action Cards */}
        <View style={styles.cardRow}>
          <View style={styles.cardHalf}>
            <FontAwesome5
              name="tasks"
              size={18}
              color="#4b5563"
              style={styles.cardIcon}
            />
            <Text style={styles.cardTitleSmall}>Manage Tasks</Text>
            <Text style={styles.cardText}>Modify the current task list</Text>
            <Button onPress={() => router.push('/tasks')} title="Tasks" />
          </View>

          <View style={styles.cardHalf}>
            <FontAwesome5
              name="user-cog"
              size={18}
              color="#4b5563"
              style={styles.cardIcon}
            />
            <Text style={styles.cardTitleSmall}>Manage Employees</Text>
            <Text style={styles.cardText}>
              Register or remove employees
            </Text>
            <Button onPress={() => router.push('/listemployee')} title="Staff" />
          </View>
        </View>

        <View style={styles.card}>
          <FontAwesome5
            name="calendar-check"
            size={18}
            color="#4b5563"
            style={styles.cardIcon}
          />
          <Text style={styles.cardTitleSmall}>Approve Shifts</Text>
          <Text style={styles.cardText}>
            Approve or reject pending shifts
          </Text>
          <Button onPress={() => router.push('/pending')} title="Pending" />
        </View>
      </ScrollView>
    </View>
  );
};

export default ManagerHomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9',
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  scrollContent: {
    paddingBottom: 20,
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
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  cardHalf: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardIcon: {
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardTitleSmall: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 12,
  },
  cardText: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 12,
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  iconMargin: {
    marginRight: 12,
  },
  shiftInfo: {
    flex: 1,
  },
  shiftName: {
    fontWeight: 'bold',
    color: '#1f2937',
  },
  shiftDetail: {
    fontSize: 12,
    color: '#6b7280',
  },
  clockIconButton: {
    backgroundColor: '#e5e7eb',
    padding: 8,
    borderRadius: 6,
  },
});
