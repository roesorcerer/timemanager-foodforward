import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import React, { useState } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import ApproveShiftModal from './ApproveShiftModal';
import RejectShiftModal from './RejectShiftModal';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';

const calculateShiftHours = (clockIn: string | Date | null, clockOut: string | Date | null) => {
  if (!clockIn || !clockOut) return 0;
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / 3600000);
};

const PendingShiftsScreen = () => {
  const {
    pendingShifts,
    users,
    approveOrRejectShift,
    loading,
  } = useAdminDashboard();

  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [isAcceptModalVisible, setIsAcceptModalVisible] = useState(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);

  const handleAction = async (action: 'approved' | 'rejected') => {
    if (!selectedShift) return;
    await approveOrRejectShift(selectedShift.id, action);
    setSelectedShift(null);
    if (action === 'approved') setIsAcceptModalVisible(false);
    else setIsRejectModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Pending Shifts</Text>
        </View>

        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Current Pending Shifts</Text>

          {pendingShifts.map((shift) => {
            const employee = users.find((u) => u.id === shift.userId);

            return (
              <View key={shift.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.profileRow}>
                    <FontAwesome5 name='user-circle' size={30} color='#515151' />
                    <Text style={styles.employeeName}>{employee ? employee.name : 'Unknown'}</Text>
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
                      {shift.clockOut ? new Date(shift.clockOut as string).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='clock' size={20} color='#030303' />
                    <Text style={styles.detailText}>
                      {shift.clockIn ? new Date(shift.clockIn as string).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) : 'N/A'} - {new Date(shift.clockOut as string).toLocaleTimeString([], {
                        hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
                      })}
                      {` (${calculateShiftHours(shift.clockIn, shift.clockOut)} hr)`}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='tasks' size={20} color='#030303' />
                    <Text style={styles.detailText}>Task: {shift.taskId || '—'}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <FontAwesome5 name='info-circle' size={20} color='#030303' />
                    <Text style={styles.detailText}>Description: {shift.description || '—'}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {selectedShift && (
        <ApproveShiftModal
          visible={isAcceptModalVisible}
          onClose={() => setIsAcceptModalVisible(false)}
          employeeName={users.find((e) => e.id === selectedShift.userId)?.name || 'Unknown'}
          shiftDetails={{
            clockInTime: selectedShift.clockIn ? selectedShift.clockIn ? new Date(selectedShift.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) : 'N/A' : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
            clockOutTime: selectedShift.clockOut ? selectedShift.clockOut ? new Date(selectedShift.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) : 'N/A' : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
            clockOutDate: selectedShift.clockOut ? new Date(selectedShift.clockOut).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A',
            tasks: selectedShift.taskId || '',
            description: selectedShift.description || '',
          }}
          onAccept={() => handleAction('approved')}
        />
      )}

      {selectedShift && (
        <RejectShiftModal
          visible={isRejectModalVisible}
          onClose={() => setIsRejectModalVisible(false)}
          employeeName={users.find((e) => e.id === selectedShift.userId)?.name || 'Unknown'}
          shiftDetails={{
            clockInTime: new Date(selectedShift.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
            clockOutTime: new Date(selectedShift.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
            clockOutDate: new Date(selectedShift.clockOut).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            tasks: selectedShift.taskId || '',
            description: selectedShift.description || '',
          }}
          onReject={() => handleAction('rejected')}
        />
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
});

export default PendingShiftsScreen;
