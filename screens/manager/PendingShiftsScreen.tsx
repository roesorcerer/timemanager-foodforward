// screens/PendingShiftsScreen.tsx
import {View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Pressable, ActivityIndicator, Platform} from 'react-native';
import React, { useState, useEffect } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTimeEntryList } from '../../hooks/useTimeEntry';
import { TimeEntry } from 'models/TimeEntry';
import { useTaskList } from '../../hooks/useTasks';
import ApproveTimeEntryModal from '../manager/ApproveTimeEntryModal';
import RejectTimeEntryModal from '../manager/RejectTimeEntryModal';


// Temporary solution to determening the duration of the shift
const calculateDuration = (clockIn: string, clockOut: string | null): string => {
  if (!clockOut) return 'Ongoing';
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  const diffMs = end.getTime() - start.getTime();
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMin = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${diffHrs}h ${diffMin}m`;
};

const PendingShiftsScreen = () => { 
// Fetch shifts from the database
const { time_entries, refreshTimeEntries } = useTimeEntryList();


// Fetch tasks from database
const { tasks, refreshTasks } = useTaskList();

// Keeps track of which time entry is currently selected for editing
const [selectedTimeEntry, setSelectedTimeEntry] = useState<TimeEntry| null>(null);

 // Controls ApproveTimeEntryModal visibility
const [isApproveModalVisible, setApproveModalVisible] = useState(false);

// Controls RejectTimeEntryModal visibility
const [isRejectModalVisible, setRejectModalVisible] = useState(false);


// Uses the taskId stored in the entry to get the name of the task performed
const getTaskNameById = (taskId: string | null): string => {
  if (!taskId) return 'No Task Selected';
  const task = tasks.find((t) => t.id === taskId);
  return task ? task.name : 'Unknown Task Selected';
};


  // Saves a new task to database and updates the UI
  const handleSaveApprovedEntry = async () => {
    refreshTimeEntries();
    setApproveModalVisible(false);
  };

  // Confirms task edit and updates the UI
  const handleSaveRejectedEntry = async () => {
    refreshTimeEntries(); // Refresh the task list
    setRejectModalVisible(false);
  };

  // Opens the approve modal with the selected time entry
  const openApproveModal = (time_entry: TimeEntry) => {
    setSelectedTimeEntry(time_entry);
    setApproveModalVisible(true);
  };

  // Opens the approve modal with the selected time entry
  const openRejectModal = (time_entry: TimeEntry) => {
    setSelectedTimeEntry(time_entry);
    setRejectModalVisible(true);
  };



return (
    <View style={styles.container}>
        <ScrollView>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Shift Manager</Text>
        </View>  

        {/* Pending Shifts List */} 
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Pending Shifts</Text>
          {time_entries.filter((entry) => entry.approvalStatus === 'pending')
          .map((entry) => (
            <View key={entry.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.taskRow}>
                  <FontAwesome5 name='tasks' size={30} color='#515151' />
                  <Text style={styles.taskName}>{entry.userName}</Text>
                </View>

                {/* Button Group on the right side of the shift */}
                <View style={styles.buttonGroup}>
                  <TouchableOpacity
                    style={styles.approveButton}
                    onPress={() => openApproveModal(entry)}
                  > 
                    <Text style={styles.editButtonText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => openRejectModal(entry)}
                  > 
                    <Text style={styles.editButtonText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Date: ' + (entry.clockOut ? new Date(entry.clockOut).toLocaleDateString() : 'N/A')}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Start Time: ' + new Date(entry.clockIn).toLocaleTimeString()}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'End Time: ' + (entry.clockOut ? new Date(entry.clockOut).toLocaleTimeString() : 'N/A')}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Task Performed: ' + getTaskNameById(entry.taskId ?? null)}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Shift Description: ' + (entry.description ?? 'No description')}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Shift Duration: ' + calculateDuration(entry.clockIn, entry.clockOut)}</Text>
                </View>

              </View>
              
            </View>
          ))}
        </View>








        </ScrollView>

      {/* Show Edit Modal */}
      {/* Conditionally Render Modal only once task has been selected */}
      {selectedTimeEntry && (
        <ApproveTimeEntryModal
          visible={isApproveModalVisible}
          onClose={() => setApproveModalVisible(false)}
          time_entry={selectedTimeEntry}
          onApprove={handleSaveApprovedEntry}
        />
      )}

      {selectedTimeEntry && (
        <RejectTimeEntryModal
          visible={isRejectModalVisible}
          onClose={() => setRejectModalVisible(false)}
          time_entry={selectedTimeEntry}
          onReject={handleSaveApprovedEntry}
        />
      )}
    </View>
);

};




const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#eef3f9', 
    paddingHorizontal: 16, 
    paddingTop: 8,
    paddingBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
  },
  headerContainer: { 
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  header: { 
    fontSize: 24, 
    fontWeight: '600', 
    color: '#1f2937' 
  },

  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  approveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8
  },

  rejectButton: {
    backgroundColor: '#af0606ff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8
  },
  
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14
  },
  cardContainer: { 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    padding: 20, 
    marginBottom: 16, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 6, 
    elevation: 2 
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 12 
  },
  card: { 
    backgroundColor: '#f9f4ee', 
    borderRadius: 12, 
    borderColor: '#e2e8f0', 
    borderWidth: 1, 
    padding: 16, 
    marginBottom: 12, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 4 
  },
  topRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  taskRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  taskName: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#333', 
    marginLeft: 8 
  },

  deleteButton: { 
    backgroundColor: '#f4a3a3', 
    borderRadius: 20, 
    paddingHorizontal: 12, 
    paddingVertical: 6 
  },
  editButtonText: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#000' 
  },
  detailGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  detailItem: { 
    width: '100%', 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  detailText: { 
    marginLeft: 8, 
    fontSize: 13, 
    color: '#030303' 
  },
});

export default PendingShiftsScreen;