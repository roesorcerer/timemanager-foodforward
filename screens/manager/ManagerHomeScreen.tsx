import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../../components/Screen';
import Button from '../../components/Button';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { useTaskList } from '../../hooks/useTasks';

const ManagerHomeScreen = () => {
  const router = useRouter();
  const { user, loading: userLoading } = useHeaderUser();
  const [isInitialized, setIsInitialized] = useState(false);

  // Add debug logging for platform and user state
  useEffect(() => {
    console.log('ManagerHomeScreen - Current State:', {
      platform: Platform.OS,
      user,
      userLoading,
      isInitialized
    });
  }, [user, userLoading, isInitialized]);

  const {
    userTimeEntries,
    loading: dataLoading,
    error,
    refresh
  } = useAdminDashboard(user?.id || '');

  const { tasks, loading: tasksLoading } = useTaskList();

  // Add debug logging for data
  useEffect(() => {
    console.log('ManagerHomeScreen - Data State:', {
      userTimeEntries,
      tasks,
      loadingStates: {
        userLoading,
        dataLoading,
        tasksLoading
      },
      error
    });
  }, [userTimeEntries, tasks, userLoading, dataLoading, tasksLoading, error]);

  useEffect(() => {
    const initializeData = async () => {
      if (!user?.id) {
        console.log('ManagerHomeScreen - No user ID available, waiting...');
        return;
      }

      if (!isInitialized) {
        console.log('ManagerHomeScreen - Initializing data for user:', user.id);
        try {
          await refresh();
          setIsInitialized(true);
          console.log('ManagerHomeScreen - Data initialized successfully');
        } catch (err) {
          console.error('ManagerHomeScreen - Failed to initialize data:', err);
        }
      }
    };

    if (!userLoading && user?.id) {
      initializeData();
    }
  }, [user, userLoading, isInitialized, refresh]);

  const getTaskName = (taskId: string | undefined) => {
    if (!taskId) return 'No task specified';
    const task = tasks.find(t => t.id.toString() === taskId.toString());
    return task ? task.name : 'Task not found';
  };

  // Show loading state while waiting for user data
  if (userLoading) {
    console.log('ManagerHomeScreen - Loading user data...');
    return (
      <Screen style={styles.screen}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Loading user data...</Text>
        </View>
      </Screen>
    );
  }

  // Show error if no user data is available
  if (!user) {
    console.log('ManagerHomeScreen - No user data available');
    return (
      <Screen style={styles.screen}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No user data available</Text>
          <Button
            title="Return to Login"
            onPress={() => router.replace('/')}
            color="#0000ff"
            width="50%"
          />
        </View>
      </Screen>
    );
  }

  // Show loading state while fetching dashboard data
  if (dataLoading || tasksLoading) {
    console.log('ManagerHomeScreen - Loading dashboard data...');
    return (
      <Screen style={styles.screen}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Loading dashboard data...</Text>
        </View>
      </Screen>
    );
  }

  // Show error state if data fetch failed
  if (error) {
    console.log('ManagerHomeScreen - Error state:', error);
    return (
      <Screen style={styles.screen}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <Button
            title="Retry"
            onPress={refresh}
            color="#0000ff"
            width="50%"
          />
        </View>
      </Screen>
    );
  }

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

  return (
    <Screen style={styles.screen}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Welcome {user?.name}! 👋</Text>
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
        {userTimeEntries.length > 0 && (
          <View style={styles.card}>
            <View style={styles.recentCardHeader}>
              <Text style={styles.cardTitle}>Latest Activity</Text>
              <View style={[
                styles.statusBadge,
                userTimeEntries[0].clockOut ? styles.completedStatus : styles.activeStatus
              ]}>
                <Text style={styles.statusText}>
                  {userTimeEntries[0].clockOut ? 'Completed' : 'Active'}
                </Text>
              </View>
            </View>

            <View style={styles.employeeInfoRow}>
              <FontAwesome5 name="user-circle" size={36} color="#4b5563" />
              <View style={styles.employeeDetails}>
                <Text style={styles.employeeName}>{userTimeEntries[0].userName}</Text>
                <Text style={styles.taskInfo}>
                  {getTaskName(userTimeEntries[0].taskId)}
                </Text>
              </View>
            </View>
            
            <View style={styles.timeDetailsContainer}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeLabel}>Started</Text>
                <Text style={styles.timeValue}>{formatTime(userTimeEntries[0].clockIn)}</Text>
                <Text style={styles.dateValue}>{formatDate(userTimeEntries[0].clockIn)}</Text>
              </View>
              
              <View style={styles.durationColumn}>
                <Text style={styles.durationValue}>
                  {formatDuration(userTimeEntries[0].hours_worked || 0)}
                </Text>
                <Text style={styles.durationLabel}>Duration</Text>
              </View>
              
              <View style={styles.timeColumn}>
                <Text style={styles.timeLabel}>Ended</Text>
                {userTimeEntries[0].clockOut ? (
                  <>
                    <Text style={styles.timeValue}>{formatTime(userTimeEntries[0].clockOut)}</Text>
                    <Text style={styles.dateValue}>{formatDate(userTimeEntries[0].clockOut)}</Text>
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
          {userTimeEntries.filter(entry => entry.clockOut).length > 0 ? (
            userTimeEntries
              .filter(entry => entry.clockOut)
              .sort((a, b) => new Date(b.clockOut!).getTime() - new Date(a.clockOut!).getTime())
              .slice(0, 3)
              .map((shift, i) => (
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
    </Screen>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  cardTitleSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  cardText: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  recentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completedStatus: {
    backgroundColor: '#d1fae5',
  },
  activeStatus: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  employeeInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  employeeDetails: {
    marginLeft: 12,
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  taskInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  timeDetailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeColumn: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  dateValue: {
    fontSize: 12,
    color: '#6b7280',
  },
  durationColumn: {
    alignItems: 'center',
  },
  durationValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  durationLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  ongoingText: {
    fontSize: 14,
    color: '#f59e0b',
    fontStyle: 'italic',
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  shiftInfo: {
    flex: 1,
    marginLeft: 12,
  },
  shiftName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  shiftTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  shiftTimeColumn: {
    flex: 1,
  },
  shiftTimeLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  shiftTimeValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  shiftDateValue: {
    fontSize: 12,
    color: '#6b7280',
  },
  shiftDurationBadge: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginHorizontal: 8,
  },
  shiftDurationText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
  },
  activeShiftText: {
    fontSize: 14,
    color: '#f59e0b',
    fontStyle: 'italic',
  },
  shiftDetail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  noDataText: {
    textAlign: 'center',
    color: '#6b7280',
    marginVertical: 10,
  },
});

export default ManagerHomeScreen;