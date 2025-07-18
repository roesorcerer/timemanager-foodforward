import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  TextInput,
  SafeAreaView,
  Dimensions,
  RefreshControl
} from 'react-native';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import { useUserInfo } from '../../hooks/useUserInfo';
import { useHeaderUser } from '../../context/HeaderUserContext';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import { useTaskList } from '../../hooks/useTasks';
import { format } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TimeEntry } from '../../models/TimeEntry';
import { Task } from '../../models/Task';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors } from '../../constants/Theme';
import { API_URL } from '../../config/env';
import ApproveShiftModal from './ApproveShiftModal';
import RejectShiftModal from './RejectShiftModal';

const calculateShiftHours = (clockIn: string | Date | null, clockOut: string | Date | null) => {
  if (!clockIn || !clockOut) return 0;
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / 3600000);
};

export default function PendingShiftsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ shiftId?: string }>();
  const scrollViewRef = useRef<ScrollView>(null);
  const { user, loading: headerUserLoading } = useHeaderUser();
  const { userInfo, loading: userLoading } = useUserInfo(user?.id || '');
  const { pendingShifts, approvedShifts, fetchUserData, loading: shiftsLoading, error: shiftsError } = useTimeManagement(user?.id || '');
  const { tasks, loading: tasksLoading } = useTaskList();
  const { refresh } = useAdminDashboard(user?.id || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedShift, setSelectedShift] = useState<TimeEntry | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionInput, setShowRejectionInput] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isAcceptModalVisible, setIsAcceptModalVisible] = useState(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);

  // Initial load
  useEffect(() => {
    fetchUserData();
    refresh();
  }, [fetchUserData, refresh]);

  // Add effect to handle navigation to specific shift
  useEffect(() => {
    const shiftId = params.shiftId;
    if (shiftId && pendingShifts.length > 0) {
      const shift = pendingShifts.find(s => s.id.toString() === shiftId);
      if (shift) {
        setSelectedShift(shift);
        setShowApprovalModal(true);
        // Scroll to the shift
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        }, 100);
      }
    }
  }, [params.shiftId, pendingShifts]);

  // Handle refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchUserData();
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [fetchUserData, refresh]);

  // Handle approve action
  const handleApprove = async () => {
    if (!selectedShift?.id) {
      Alert.alert('Error', 'No shift selected');
      return;
    }

    setProcessingAction(true);
    try {
      const response = await fetch(`https://${API_URL}/api/entries/${selectedShift.id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          approvalStatus: 'approved',
          approvedBy: user?.id,
          approvedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to approve shift');
      }

      await fetchUserData();
      await refresh();
      setShowApprovalModal(false);
      setSelectedShift(null);
      Alert.alert('Success', 'Shift approved successfully');
    } catch (err) {
      console.error('Error approving shift:', err);
      Alert.alert('Error', 'Failed to approve shift');
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle reject action
  const handleReject = async () => {
    if (!selectedShift?.id) {
      Alert.alert('Error', 'No shift selected');
      return;
    }

    if (!rejectionReason.trim()) {
      Alert.alert('Error', 'Please provide a reason for rejection');
      return;
    }

    setProcessingAction(true);
    try {
      const response = await fetch(`https://${API_URL}/api/entries/${selectedShift.id}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          approvalStatus: 'rejected',
          rejectedBy: user?.id,
          rejectedAt: new Date().toISOString(),
          rejectionReason: rejectionReason.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reject shift');
      }

      await fetchUserData();
      await refresh();
      setShowRejectionModal(false);
      setSelectedShift(null);
      setRejectionReason('');
      Alert.alert('Success', 'Shift rejected successfully');
    } catch (err) {
      console.error('Error rejecting shift:', err);
      Alert.alert('Error', 'Failed to reject shift');
    } finally {
      setProcessingAction(false);
    }
  };

  // Reset selected shift when modals close
  const handleCloseAcceptModal = useCallback(() => {
    setIsAcceptModalVisible(false);
    setSelectedShift(null);
  }, []);

  const handleCloseRejectModal = useCallback(() => {
    setIsRejectModalVisible(false);
    setSelectedShift(null);
  }, []);

  if (loading && pendingShifts.length === 0) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size={48} 
          color="#4CAF50"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Pending Shifts</Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Shifts Awaiting Approval</Text>

          {pendingShifts.length === 0 ? (
            <Text style={styles.noShiftsText}>No pending shifts to review</Text>
          ) : (
            pendingShifts.map((shift) => (
              <View 
                key={shift.id} 
                style={[
                  styles.card,
                  selectedShift?.id === shift.id && styles.selectedCard
                ]}
              >
                <View style={styles.topRow}>
                  <View style={styles.profileRow}>
                    <FontAwesome5 name='user-circle' size={30} color='#515151' />
                    <Text style={styles.employeeName}>{shift.userName}</Text>
                  </View>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={styles.approveButton}
                      onPress={() => {
                        setSelectedShift(shift);
                        setIsAcceptModalVisible(true);
                      }}>
                      <Text style={styles.buttonText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejectButton}
                      onPress={() => {
                        setSelectedShift(shift);
                        setIsRejectModalVisible(true);
                      }}>
                      <Text style={styles.buttonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.detailGrid}>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='calendar' size={20} color='#030303' />
                    <Text style={styles.detailText}>
                      {new Date(shift.clockOut as string).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='clock' size={20} color='#030303' />
                    <Text style={styles.detailText}>
                      {new Date(shift.clockIn).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })} - {new Date(shift.clockOut as string).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='tasks' size={20} color='#030303' />
                    <Text style={styles.detailText}>
                      Task: {shift.taskName || '—'}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='info-circle' size={20} color='#030303' />
                    <Text style={styles.detailText}>Description: {shift.description || '—'}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Activity Section */}
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          <Text style={styles.cardSubtitle}>Last 3 approved/denied shifts</Text>
          
          {approvedShifts.length === 0 ? (
            <Text style={styles.noShiftsText}>No recent activity</Text>
          ) : (
            approvedShifts
              .sort((a, b) => {
                const dateA = new Date(a.updatedAt || a.clockOut || a.clockIn);
                const dateB = new Date(b.updatedAt || b.clockOut || b.clockIn);
                return dateB.getTime() - dateA.getTime();
              })
              .slice(0, 3)
              .map((shift) => (
                <View key={shift.id} style={styles.activityCard}>
                  <View style={styles.activityHeader}>
                    <FontAwesome5 name='user-circle' size={24} color='#515151' />
                    <Text style={styles.employeeName}>{shift.userName}</Text>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: shift.approvalStatus === 'approved' ? '#4CAF50' : '#f44336' }
                    ]}>
                      <Text style={styles.statusText}>{shift.approvalStatus}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.activityDetails}>
                    <View style={styles.detailItem}>
                      <FontAwesome5 name='calendar' size={16} color='#030303' />
                      <Text style={styles.detailText}>
                        {new Date(shift.clockOut as string).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <FontAwesome5 name='clock' size={16} color='#030303' />
                      <Text style={styles.detailText}>
                        {new Date(shift.clockIn).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })} - {new Date(shift.clockOut as string).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <FontAwesome5 name='tasks' size={16} color='#030303' />
                      <Text style={styles.detailText}>
                        Task: {shift.taskName || '—'}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
          )}
        </View>

        <ApproveShiftModal
          visible={isAcceptModalVisible}
          onClose={handleCloseAcceptModal}
          employeeName={selectedShift?.userName || ''}
          shiftDetails={{
            clockOutDate: selectedShift?.clockOut ? new Date(selectedShift.clockOut).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            }) : '',
            clockInTime: selectedShift?.clockIn ? new Date(selectedShift.clockIn).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            }) : '',
            clockOutTime: selectedShift?.clockOut ? new Date(selectedShift.clockOut).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            }) : '',
            tasks: selectedShift?.taskName || '',
            description: selectedShift?.description || ''
          }}
          onAccept={handleApprove}
        />

        <RejectShiftModal
          visible={isRejectModalVisible}
          onClose={handleCloseRejectModal}
          employeeName={selectedShift?.userName || ''}
          shiftDetails={{
            clockOutDate: selectedShift?.clockOut ? new Date(selectedShift.clockOut).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            }) : '',
            clockInTime: selectedShift?.clockIn ? new Date(selectedShift.clockIn).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            }) : '',
            clockOutTime: selectedShift?.clockOut ? new Date(selectedShift.clockOut).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            }) : '',
            tasks: selectedShift?.taskId || '',
            description: selectedShift?.description || ''
          }}
          onReject={handleReject}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9',
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerContainer: {
    marginBottom: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  errorText: {
    color: '#c62828',
  },
  cardContainer: {
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  noShiftsText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeName: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  rejectButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    color: '#666',
  },
  activityCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    marginLeft: 'auto',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  activityDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
});