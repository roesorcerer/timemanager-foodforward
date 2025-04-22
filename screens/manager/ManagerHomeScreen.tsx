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
    refreshData
  } = useAdminDashboard();

  // Add debug logging
  useEffect(() => {
    console.log('Latest completed entries:', latestCompletedEntries);
    console.log('Most recent activity:', mostRecentActivity);
  }, [latestCompletedEntries, mostRecentActivity]);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${remainingMinutes}m`;
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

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

  // Add error handling UI
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Button onPress={refreshData} title="Retry" />
      </View>
    );
  }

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

        {/* Most Recent Activity */}
        {mostRecentActivity && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Latest Activity</Text>
            <Text style={styles.cardSubtitle}>
              {mostRecentActivity.isClockedIn ? 'Currently Working' : 'Last Completed Shift'}
            </Text>
            <View style={styles.activityDetails}>
              <Text style={styles.employeeName}>{mostRecentActivity.userName}</Text>
              <Text style={styles.timeInfo}>
                Started: {formatDateTime(mostRecentActivity.clockIn)}
              </Text>
              {mostRecentActivity.clockOut && (
                <Text style={styles.timeInfo}>
                  Ended: {formatDateTime(mostRecentActivity.clockOut)}
                </Text>
              )}
              <Text style={styles.taskInfo}>
                Task: {mostRecentActivity.taskName || mostRecentActivity.taskId || '—'}
              </Text>
              <Text style={styles.durationInfo}>
                Duration: {formatDuration(mostRecentActivity.duration || 0)}
              </Text>
            </View>
          </View>
        )}

        {/* Latest Completed Shifts */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Completed Shifts</Text>
          <Text style={styles.cardSubtitle}>Last 3 shifts clocked out</Text>
          {loading ? (
            <Text style={styles.loadingText}>Loading shifts...</Text>
          ) : latestCompletedEntries && latestCompletedEntries.length > 0 ? (
            latestCompletedEntries.map((shift, i) => (
              <View key={i} style={styles.shiftRow}>
                <FontAwesome5 name="user-circle" size={36} color="#4b5563" />
                <View style={styles.shiftInfo}>
                  <Text style={styles.shiftName}>{shift.userName}</Text>
                  <Text style={styles.shiftDetail}>
                    {formatDateTime(shift.clockIn)} - {formatDateTime(shift.clockOut || '')}
                  </Text>
                  <Text style={styles.shiftDetail}>
                    Task: {shift.taskName || shift.taskId || '—'}
                  </Text>
                  <Text style={styles.shiftDetail}>
                    Duration: {formatDuration(shift.duration || 0)}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noDataText}>No completed shifts yet</Text>
          )}
        </View>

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

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9ff', 
    paddingHorizontal: 16, 
    paddingVertical: 24 
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: { 
    marginBottom: 24 
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: '600', 
    color: '#1f2937',
    textAlign: 'center' 
  },
  headerSubtitle: { 
    fontSize: 14, 
    color: '#6b7280', 
    textAlign: 'center', 
    marginTop: 4 
  },
  card: { 
    backgroundColor: '#fffdf7', 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 16, 
    shadowColor: '#000', 
    shadowOpacity: 0.08, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 8, 
    elevation: 3 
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
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardIcon: {
    marginBottom: 8,
    color: '#4b5563',
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 8 
  },
  cardTitleSmall: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 4 
  },
  cardSubtitle: { 
    fontSize: 14, 
    color: '#6b7280', 
    marginBottom: 12 
  },
  cardText: { 
    fontSize: 13, 
    color: '#6b7280', 
    marginBottom: 12 
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0ebe3',
    backgroundColor: '#fffdf7',
    borderRadius: 12,
    marginBottom: 8,
  },
  shiftInfo: {
    flex: 1,
    marginLeft: 12,
  },
  shiftName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  shiftDetail: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 2,
  },
  activityDetails: {
    marginTop: 12,
    backgroundColor: '#fffdf7',
    borderRadius: 12,
    padding: 12,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  timeInfo: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  taskInfo: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  durationInfo: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563eb',
    marginTop: 4,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    marginVertical: 12,
  },
  noDataText: {
    textAlign: 'center',
    color: '#6b7280',
    marginVertical: 12,
  },
  actionButton: {
    backgroundColor: '#7ba89a',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  }
});

export default ManagerHomeScreen;
