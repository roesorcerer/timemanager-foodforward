import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Platform
} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import ApproveShiftModal from './ApproveShiftModal';
import RejectShiftModal from './RejectShiftModal';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import { initializeNotifications } from '../../utils/notifications';
import { TimeEntry } from '../../models/TimeEntry';

const calculateShiftHours = (clockIn: string | Date | null, clockOut: string | Date | null) => {
  if (!clockIn || !clockOut) return 0;
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / 3600000);
};

const PendingShiftsScreen = () => {
  const [selectedShift, setSelectedShift] = useState<TimeEntry | null>(null);
  const [isAcceptModalVisible, setIsAcceptModalVisible] = useState(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const {
    loading,
    error,
    pendingShifts,
    approvedShifts,
    approveShift,
    rejectShift,
    fetchShifts
  } = useTimeManagement('');

  // Initialize notifications only once when component mounts
  useEffect(() => {
    const initNotifications = async () => {
      try {
        await initializeNotifications();
      } catch (error) {
        console.warn('Failed to initialize notifications:', error);
      }
    };
    initNotifications();
  }, []); // Empty dependency array means this runs once on mount

  const loadAllData = useCallback(async () => {
    try {
      console.log('Loading all shift data...');
      await fetchShifts();
    } catch (error) {
      console.error('Error loading shifts:', error);
    }
  }, [fetchShifts]);

  // Initial load
  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Handle refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadAllData();
    } finally {
      setRefreshing(false);
    }
  }, [loadAllData]);

  // Handle approve action
  const handleApprove = useCallback(async () => {
    if (!selectedShift) return;

    try {
      const success = await approveShift(selectedShift.id);

      if (success) {
        await loadAllData();
        setIsAcceptModalVisible(false);
        setSelectedShift(null);
      }
    } catch (error) {
      console.error('Error approving shift:', error);
    }
  }, [selectedShift, approveShift, loadAllData]);

  // Handle reject action
  const handleReject = useCallback(async (reason: string) => {
    if (!selectedShift) return;

    try {
      const success = await rejectShift(selectedShift.id, reason);

      if (success) {
        await loadAllData();
        setIsRejectModalVisible(false);
        setSelectedShift(null);
      }
    } catch (error) {
      console.error('Error rejecting shift:', error);
    }
  }, [selectedShift, rejectShift, loadAllData]);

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
              <View key={shift.id} style={styles.card}>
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
                      Task: {shift.taskName || shift.taskId || '—'}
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
            tasks: selectedShift?.taskId || '',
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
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
});

export default PendingShiftsScreen;
