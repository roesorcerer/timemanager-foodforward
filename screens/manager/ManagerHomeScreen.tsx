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
import { useHeaderUser } from '../../context/HeaderUserContext';
import { useTaskList } from '../../hooks/useTasks';

const ManagerHomeScreen = () => {
  const router = useRouter();
  const { user } = useHeaderUser();
  const {
    latestCompletedEntries,
    mostRecentActivity,
    generateCSVReport,
    loading,
    error,
    refreshData
  } = useAdminDashboard();

  // Add task list hook
  const { tasks, loading: tasksLoading } = useTaskList();

  // Function to get task name by ID
  const getTaskName = (taskId: string | undefined) => {
    if (!taskId) return 'No task specified';
    const task = tasks.find(t => t.id.toString() === taskId.toString());
    return task ? task.name : 'Task not found';
  };

  // Add debug logging
  useEffect(() => {
    console.log('Latest completed entries:', latestCompletedEntries);
    console.log('Most recent activity:', mostRecentActivity);
  }, [latestCompletedEntries, mostRecentActivity]);

  const formatDuration = (hours: number) => {
    if (!hours) return '0h 0m';
    
    const totalMinutes = Math.round(hours * 60);
    const hoursPart = Math.floor(totalMinutes / 60);
    const minutesPart = totalMinutes % 60;
    
    if (hoursPart > 0) {
      return `${hoursPart}h ${minutesPart}m`;
    }
    return `${minutesPart}m`;
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric'
    });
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
          <Text style={styles.headerTitle}>Welcome {user?.name || 'User'}! 👋</Text>
          <Text style={styles.headerSubtitle}>
            Today is{' '}
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Most Recent Activity  */}
        {mostRecentActivity && (
          <View style={styles.card}>
            <View style={styles.recentCardHeader}>
              <Text style={styles.cardTitle}>Latest Activity</Text>
              <View style={[
                styles.statusBadge,
                mostRecentActivity.isClockedIn ? styles.activeStatus : styles.completedStatus
              ]}>
                <Text style={styles.statusText}>
                  {mostRecentActivity.isClockedIn ? 'Active' : 'Completed'}
                </Text>
              </View>
            </View>
            
            <View style={styles.employeeInfoRow}>
              <FontAwesome5 name="user-circle" size={36} color="#4b5563" />
              <View style={styles.employeeDetails}>
                <Text style={styles.employeeName}>{mostRecentActivity.userName}</Text>
                <Text style={styles.taskInfo}>
                  {getTaskName(mostRecentActivity.taskId)}
                </Text>
              </View>
            </View>
            
            <View style={styles.timeDetailsContainer}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeLabel}>Started</Text>
                <Text style={styles.timeValue}>{formatTime(mostRecentActivity.clockIn)}</Text>
                <Text style={styles.dateValue}>{formatDate(mostRecentActivity.clockIn)}</Text>
              </View>
              
              <View style={styles.durationColumn}>
                <Text style={styles.durationValue}>
                  {formatDuration(mostRecentActivity.hours_worked || 0)}
                </Text>
                <Text style={styles.durationLabel}>Duration</Text>
              </View>
              
              <View style={styles.timeColumn}>
                <Text style={styles.timeLabel}>Ended</Text>
                {mostRecentActivity.clockOut ? (
                  <>
                    <Text style={styles.timeValue}>{formatTime(mostRecentActivity.clockOut)}</Text>
                    <Text style={styles.dateValue}>{formatDate(mostRecentActivity.clockOut)}</Text>
                  </>
                ) : (
                  <Text style={styles.ongoingText}>In progress</Text>
                )}
              </View>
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
                  
                  <View style={styles.shiftTimeRow}>
                    <View style={styles.shiftTimeColumn}>
                      <Text style={styles.shiftTimeLabel}>Start:</Text>
                      <Text style={styles.shiftTimeValue}>{formatTime(shift.clockIn)}</Text>
                      <Text style={styles.shiftDateValue}>{formatDate(shift.clockIn)}</Text>
                    </View>
                    
                    <View style={styles.shiftDurationBadge}>
                      <Text style={styles.shiftDurationText}>
                        {formatDuration(shift.hours_worked || 0)}
                      </Text>
                    </View>
                    
                    <View style={styles.shiftTimeColumn}>
                      <Text style={styles.shiftTimeLabel}>End:</Text>
                      {shift.clockOut ? (
                        <>
                          <Text style={styles.shiftTimeValue}>{formatTime(shift.clockOut)}</Text>
                          <Text style={styles.shiftDateValue}>{formatDate(shift.clockOut)}</Text>
                        </>
                      ) : (
                        <Text style={styles.activeShiftText}>In progress</Text>
                      )}
                    </View>
                  </View>
                  
                  <Text style={styles.shiftDetail}>
                    Task: {getTaskName(shift.taskId)}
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
    paddingHorizontal: 12, 
    paddingVertical: 16,
    paddingTop: 140,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  header: { 
    marginBottom: 16 
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#1f2937',
    textAlign: 'center' 
  },
  headerSubtitle: { 
    fontSize: 12, 
    color: '#6b7280', 
    textAlign: 'center', 
    marginTop: 4 
  },
  card: { 
    backgroundColor: '#fffdf7', 
    borderRadius: 12, 
    padding: 8, 
    marginBottom: 8, 
    shadowColor: '#000', 
    shadowOpacity: 0.08, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 8, 
    elevation: 3 
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  cardHalf: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardIcon: {
    marginBottom: 6,
    color: '#4b5563',
  },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 6 
  },
  cardTitleSmall: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 4 
  },
  cardSubtitle: { 
    fontSize: 12, 
    color: '#6b7280', 
    marginBottom: 8 
  },
  cardText: { 
    fontSize: 12, 
    color: '#6b7280', 
    marginBottom: 8 
  },

  recentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  activeStatus: {
    backgroundColor: '#e0f2fe',
  },
  completedStatus: {
    backgroundColor: '#e0e7ff',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1f2937',
  },
  employeeInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    padding: 6,
    backgroundColor: '#fffdf7',
    borderRadius: 8,
  },
  employeeDetails: {
    marginLeft: 10,
  },
  employeeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  taskInfo: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  timeDetailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0ebe3',
    marginVertical: 4,
  },
  timeColumn: {
    alignItems: 'center',
    width: '30%',
  },
  timeLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 1,
  },
  timeValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
  },
  dateValue: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 0,
  },
  durationColumn: {
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  durationValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  durationLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 1,
  },
  ongoingText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#16a34a',
    marginTop: 4,
  },
  
 
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0ebe3',
    backgroundColor: '#fffdf7',
    borderRadius: 8,
    marginBottom: 4,
  },
  shiftInfo: {
    flex: 1,
    marginLeft: 8,
  },
  shiftName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  shiftTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    backgroundColor: '#f9fafb',
    padding: 4,
    borderRadius: 6,
  },
  shiftTimeColumn: {
    alignItems: 'center',
    width: '32%',
  },
  shiftTimeLabel: {
    fontSize: 9,
    color: '#6b7280',
    marginBottom: 0,
  },
  shiftTimeValue: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1f2937',
  },
  shiftDateValue: {
    fontSize: 8,
    color: '#6b7280',
    marginTop: 0,
  },
  shiftDurationBadge: {
    backgroundColor: '#eef2ff',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  shiftDurationText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563eb',
  },
  activeShiftText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#16a34a',
    marginTop: 2,
  },
  shiftDetail: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 1,
  },
  
  // Other styles
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    marginVertical: 10,
  },
  noDataText: {
    textAlign: 'center',
    color: '#6b7280',
    marginVertical: 10,
  },
});

export default ManagerHomeScreen;