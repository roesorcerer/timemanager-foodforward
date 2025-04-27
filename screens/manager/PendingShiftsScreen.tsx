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
  const [pendingShifts, setPendingShifts] = useState<TimeEntry[]>([]);
  const [recentShifts, setRecentShifts] = useState<TimeEntry[]>([]);
  const [selectedShift, setSelectedShift] = useState<TimeEntry | null>(null);
  const [isAcceptModalVisible, setIsAcceptModalVisible] = useState(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const {
    loading,
    error,
    approveShift,
    rejectShift,
    getPendingShifts,
    getRecentlyProcessedShifts
  } = useTimeManagement();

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
      const [pending, recent] = await Promise.all([
        getPendingShifts().catch(error => {
          console.error('Error fetching pending shifts:', error);
          return [];
        }),
        getRecentlyProcessedShifts().catch(error => {
          console.error('Error fetching recent shifts:', error);
          return [];
        })
      ]);
      
      console.log('Pending shifts loaded:', pending);
      console.log('Recent shifts loaded:', recent);
      
      setPendingShifts(Array.isArray(pending) ? pending : []);
      setRecentShifts(Array.isArray(recent) ? recent : []);
    } catch (error) {
      console.error('Error loading shifts:', error);
    }
  }, [getPendingShifts, getRecentlyProcessedShifts]);

  // Initial load
  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Add useEffect to monitor state changes
  useEffect(() => {
    console.log('Current pending shifts:', pendingShifts);
  }, [pendingShifts]);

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
      const success = await approveShift(
        selectedShift.id.toString(),
        selectedShift.userId,
        selectedShift.userName as string
      );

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
      const success = await rejectShift(
        selectedShift.id.toString(),
        selectedShift.userId,
        selectedShift.userName as string,
        reason
      );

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

        {/* Recent Processed Shifts Section */}
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Recently Processed Shifts</Text>
          
          {recentShifts.map((shift) => (
            <View key={shift.id} style={[styles.card, styles.recentCard]}>
              <View style={styles.topRow}>
                <View style={styles.profileRow}>
                  <FontAwesome5 name='user-circle' size={30} color='#515151' />
                  <View>
                    <Text style={styles.employeeName}>{shift.userName}</Text>
                    <Text style={[
                      styles.statusText,
                      { color: (shift.approvalStatus || 'pending') === 'approved' ? '#4CAF50' : '#f44336' }
                    ]}>
                      {(shift.approvalStatus || 'pending').toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='calendar' size={20} color='#030303' />
                  <Text style={styles.detailText}>
                    {new Date(shift.clockOut as string).toLocaleDateString()}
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
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {selectedShift && (
        <>
          <ApproveShiftModal
            visible={isAcceptModalVisible}
            onClose={handleCloseAcceptModal}
            employeeName={selectedShift.userName as string}
            shiftDetails={{
              clockInTime: new Date(selectedShift.clockIn).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              }),
              clockOutTime: new Date(selectedShift.clockOut as string).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              }),
              clockOutDate: new Date(selectedShift.clockOut as string).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              }),
              tasks: selectedShift.taskId || '',
              description: selectedShift.description || ''
            }}
            onAccept={handleApprove}
          />

          <RejectShiftModal
            visible={isRejectModalVisible}
            onClose={handleCloseRejectModal}
            employeeName={selectedShift.userName as string}
            shiftDetails={{
              clockInTime: new Date(selectedShift.clockIn).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              }),
              clockOutTime: new Date(selectedShift.clockOut as string).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              }),
              clockOutDate: new Date(selectedShift.clockOut as string).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              }),
              tasks: selectedShift.taskId || '',
              description: selectedShift.description || ''
            }}
            onReject={handleReject}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef3f9', paddingHorizontal: 16, paddingVertical: 24 },
  headerContainer: { marginBottom: 24 },
  header: { fontSize: 24, fontWeight: '600', textAlign: 'center', color: '#1f2937' },
  cardContainer: { backgroundColor: '#fff', borderRadius: 12, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#1f2937', marginBottom: 12 },
  card: { backgroundColor: '#f9f4ee', borderRadius: 12, borderColor: '#e2e8f0', borderWidth: 1, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  employeeName: { fontSize: 16, fontWeight: '600', color: '#333', marginLeft: 8 },
  buttonRow: { flexDirection: 'row' },
  approveButton: { backgroundColor: '#cde4b3', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  rejectButton: { backgroundColor: '#f4a3a3', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  buttonText: { fontSize: 14, fontWeight: '600', color: '#000' },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  detailItem: { width: '48%', flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  detailText: { marginLeft: 8, fontSize: 13, color: '#030303' },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
  },
  noShiftsText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 16,
    marginTop: 20,
  },
  recentCard: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default PendingShiftsScreen;
