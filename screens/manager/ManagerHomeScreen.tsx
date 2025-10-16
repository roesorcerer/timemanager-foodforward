import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Screen from '../../components/Screen';
import Button from '../../components/Button';
import WebAdminLayout from '../../components/admin/WebAdminLayout';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { useTaskList } from '../../hooks/useTasks';
import { Task } from '../../models/Task';
import { TimeEntry } from '../../models/TimeEntry';

// Interface for TimeEntry with additional properties added by useAdminDashboard
interface EnhancedTimeEntry extends TimeEntry {
  userName?: string;
  taskName?: string;
}


// FIX: USER TIME ENTRIES BEING APPROVED


const ManagerHomeScreen = () => {
  const router = useRouter();
  const { user, loading: userLoading } = useHeaderUser();
  const [isInitialized, setIsInitialized] = useState(false);

  const {
    userTimeEntries,
    loading: dataLoading,
    error,
    refresh
  } = useAdminDashboard(user?.id || '');

  const { tasks, loading: tasksLoading } = useTaskList();

  // Debug logging
  useEffect(() => {
    console.log('[ManagerHomeScreen] Current state:', {
      userTimeEntries,
      dataLoading,
      error,
      user
    });
  }, [userTimeEntries, dataLoading, error, user]);

  // Memoize the initialization function
  const initializeData = useCallback(async () => {
    if (!user?.id || isInitialized) {
      return;
    }

    console.log('ManagerHomeScreen - Initializing data for user:', user.id);
    try {
      await refresh();
      setIsInitialized(true);
      console.log('ManagerHomeScreen - Data initialized successfully');
    } catch (err) {
      console.error('ManagerHomeScreen - Failed to initialize data:', err);
    }
  }, [user?.id, isInitialized, refresh]);

  // Initialize data only when user is loaded and not initialized
  useEffect(() => {
    if (!userLoading && user?.id && !isInitialized) {
      initializeData();
    }
  }, [userLoading, user?.id, isInitialized, initializeData]);

  // Debug logging
  useEffect(() => {
    console.log('ManagerHomeScreen - Current State:', {
      platform: Platform.OS,
      user,
      userLoading,
      isInitialized,
      dataLoading,
      tasksLoading
    });
  }, [user, userLoading, isInitialized, dataLoading, tasksLoading]);

  const getTaskName = (taskId: string | Task | undefined) => {
    if (!taskId) return 'No task specified';
    
    // If taskId is already a Task object, return its name
    if (typeof taskId === 'object' && 'name' in taskId) {
      return taskId.name;
    }
    
    // If taskId is a string, find the task by ID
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
    if (!hours || isNaN(hours)) return '0h 0m';
    const totalMinutes = Math.round(hours * 60);
    const hoursPart = Math.floor(totalMinutes / 60);
    const minutesPart = totalMinutes % 60;
    if (hoursPart > 0) {
      return `${hoursPart}h ${minutesPart}m`;
    }
    return `${minutesPart}m`;
  };

  const calculateDuration = (clockIn: string, clockOut: string) => {
    const start = new Date(clockIn);
    const end = new Date(clockOut);
    const durationMs = end.getTime() - start.getTime();
    return durationMs / (1000 * 60 * 60); // Convert to hours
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

  // Render dashboard content
  const dashboardContent = (
    <View style={Platform.OS === 'web' ? styles.webContainer : styles.mobileContainer}>
      {/* Welcome Header */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeTitle}>Welcome back, {user?.name}!</Text>
        <Text style={styles.welcomeSubtitle}>
          Here's what's happening with your team today
        </Text>
      </View>

      {/* Stats Cards Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <FontAwesome5 name="users" size={24} color="#3b82f6" />
          </View>
          <Text style={styles.statNumber}>
            {userTimeEntries.filter(entry => entry.clockOut).length}
          </Text>
          <Text style={styles.statLabel}>Completed Shifts</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <FontAwesome5 name="clock" size={24} color="#10b981" />
          </View>
          <Text style={styles.statNumber}>
            {userTimeEntries.filter(entry => !entry.clockOut).length}
          </Text>
          <Text style={styles.statLabel}>Active Workers</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <FontAwesome5 name="calendar-check" size={24} color="#f59e0b" />
          </View>
          <Text style={styles.statNumber}>5</Text>
          <Text style={styles.statLabel}>Pending Approvals</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <FontAwesome5 name="chart-line" size={24} color="#ef4444" />
          </View>
          <Text style={styles.statNumber}>
            {Math.round(userTimeEntries.reduce((sum, entry) => 
              sum + (entry.hours_worked || 0), 0))}h
          </Text>
          <Text style={styles.statLabel}>Total Hours</Text>
        </View>
      </View>

      {/* Main Content Grid */}
      <View style={styles.contentGrid}>
        {/* Latest Activity Card */}
        <View style={styles.mainCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Latest Activity</Text>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>View All</Text>
              <FontAwesome5 name="arrow-right" size={12} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {userTimeEntries.length > 0 ? (
            <View style={styles.activityItem}>
              <FontAwesome5 name="user-circle" size={40} color="#4b5563" />
              <View style={styles.activityInfo}>
                <Text style={styles.activityName}>{(userTimeEntries[0] as EnhancedTimeEntry).userName}</Text>
                <Text style={styles.activityTask}>
                  {(userTimeEntries[0] as EnhancedTimeEntry).taskName || getTaskName(userTimeEntries[0].taskIds)}
                </Text>
                <Text style={styles.activityTime}>
                  {formatTime(userTimeEntries[0].clockIn)} - {formatTime(userTimeEntries[0].clockOut!)}
                </Text>
              </View>
              <View style={styles.activityDuration}>
                <Text style={styles.durationValue}>
                  {formatDuration(userTimeEntries[0].hours_worked || 
                    calculateDuration(userTimeEntries[0].clockIn, userTimeEntries[0].clockOut!))}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={styles.noDataText}>No recent activity</Text>
          )}
        </View>

        {/* Quick Actions Card */}
        <View style={styles.actionsCard}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(admin)/pending')}
          >
            <FontAwesome5 name="calendar-check" size={20} color="#3b82f6" />
            <Text style={styles.actionText}>Approve Shifts</Text>
            <FontAwesome5 name="chevron-right" size={14} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(admin)/tasks')}
          >
            <FontAwesome5 name="tasks" size={20} color="#10b981" />
            <Text style={styles.actionText}>Manage Tasks</Text>
            <FontAwesome5 name="chevron-right" size={14} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(admin)/listemployee')}
          >
            <FontAwesome5 name="users" size={20} color="#f59e0b" />
            <Text style={styles.actionText}>Manage Staff</Text>
            <FontAwesome5 name="chevron-right" size={14} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Shifts Table */}
      <View style={styles.tableCard}>
        <Text style={styles.cardTitle}>Recent Shifts</Text>
        
        {userTimeEntries.filter(entry => entry.clockOut).length > 0 ? (
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderCell}>Employee</Text>
              <Text style={styles.tableHeaderCell}>Task</Text>
              <Text style={styles.tableHeaderCell}>Duration</Text>
              <Text style={styles.tableHeaderCell}>Date</Text>
              <Text style={styles.tableHeaderCell}>Status</Text>
            </View>
            
            {userTimeEntries
              .filter(entry => entry.clockOut)
              .sort((a, b) => new Date(b.clockOut!).getTime() - new Date(a.clockOut!).getTime())
              .slice(0, 5)
              .map((shift, i) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{(shift as EnhancedTimeEntry).userName}</Text>
                  <Text style={styles.tableCell}>{(shift as EnhancedTimeEntry).taskName || getTaskName(shift.taskIds)}</Text>
                  <Text style={styles.tableCell}>
                    {formatDuration(shift.hours_worked || 
                      calculateDuration(shift.clockIn, shift.clockOut!))}
                  </Text>
                  <Text style={styles.tableCell}>{formatDate(shift.clockOut!)}</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>Approved</Text>
                  </View>
                </View>
              ))}
          </View>
        ) : (
          <Text style={styles.noDataText}>No recent shifts</Text>
        )}
      </View>
    </View>
  );

  // Return appropriate layout based on platform
  if (Platform.OS === 'web') {
    return (
      <WebAdminLayout>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {dashboardContent}
        </ScrollView>
      </WebAdminLayout>
    );
  }

  return (
    <Screen style={styles.screen}>
      <ScrollView style={styles.container}>
        {dashboardContent}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  // Common styles
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  
  // Layout containers
  webContainer: {
    flex: 1,
    ...Platform.select({
      web: {
        maxWidth: 1400,
        width: '100%',
        alignSelf: 'center',
      }
    })
  },
  mobileContainer: {
    flex: 1,
    padding: 16,
  },

  // Welcome section
  welcomeSection: {
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 18,
    color: '#6b7280',
  },

  // Stats row
  statsRow: {
    flexDirection: 'row',
    marginBottom: 32,
    ...Platform.select({
      web: {
        justifyContent: 'space-between',
      },
      default: {
        justifyContent: 'space-between',
        flexWrap: 'wrap',
      }
    })
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    ...Platform.select({
      web: {
        flex: 1,
        minWidth: 200,
      },
      default: {
        width: '48%',
        marginBottom: 16,
      }
    })
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },

  // Content grid
  contentGrid: {
    flexDirection: 'row',
    marginBottom: 32,
    ...Platform.select({
      web: {
        justifyContent: 'space-between',
      },
      default: {
        flexDirection: 'column',
      }
    })
  },

  // Main card (Latest Activity)
  mainCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    ...Platform.select({
      web: {
        flex: 2,
      }
    })
  },

  // Actions card
  actionsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    ...Platform.select({
      web: {
        flex: 1,
      }
    })
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },

  // Activity item
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
  },
  activityInfo: {
    flex: 1,
    marginLeft: 16,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  activityTask: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  activityDuration: {
    alignItems: 'center',
  },

  // Action buttons
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    ...Platform.select({
      web: {
        cursor: 'pointer' as any,
      }
    })
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 12,
  },

  // Table card
  tableCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  table: {
    marginTop: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
  },
  tableHeaderCell: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'left',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tableCell: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
  },
  statusBadge: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#065f46',
  },

  // Duration value (shared)
  durationValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b82f6',
  },

  // Loading and error states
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
    fontSize: 16,
    padding: 32,
  },
});

export default ManagerHomeScreen;