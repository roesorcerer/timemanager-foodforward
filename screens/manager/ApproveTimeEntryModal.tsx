// screens/ApproveTimeEntryModal.tsx
import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { TimeEntry } from '../../models/TimeEntry';
import timeEntryService from '../../services/timeEntryService';

// Props that are passed to the modal
interface ApproveTimeEntryModalProps {
  visible: boolean;
  onClose: () => void;
  time_entry: TimeEntry;
  onApprove: (updatedTimeEntry: TimeEntry) => void;
}



const ApproveTimeEntryModal: React.FC<ApproveTimeEntryModalProps> = ({
    visible,
    onClose,
    time_entry,
    onApprove

}) => {
  const [userName, setUserName] = useState(time_entry.userName);
  const [description, setDescription] = useState(time_entry.description);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update the name and description based on the time entry which was selected
  useEffect(() => {
    if(visible) resetModal();
  }, [visible]);

  const resetModal = () => {
    // Clear Name and Description
    setUserName(time_entry.userName);
    setDescription(time_entry.description);
  }

const validateAndApprove = async () => {
    setError('');
    
    setIsLoading(true);
    try {
const savedApprovedEntry = await timeEntryService.determineTimeEntry(time_entry.id, 'approved');
      onApprove(savedApprovedEntry);

      //Close the modal
      onClose();

      

    } catch (e: any) {
        console.error('Error in validateAndApprove:', e);
        setError(e.message || 'Failed to approve the entry');
    } finally {
        setIsLoading(false);
    }



};


return (
    <Modal visible={visible} transparent animationType="slide">
    <View style={styles.container}>
        {/* Selected Time Entry */} 
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Pending Shifts</Text>
            <View key={time_entry.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.taskRow}>
                  <FontAwesome5 name='tasks' size={30} color='#515151' />
                  <Text style={styles.taskName}>{time_entry.userName}</Text>
                </View>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Date: ' + (time_entry.clockOut ? new Date(time_entry.clockOut).toLocaleDateString() : 'N/A')}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Start Time: ' + new Date(time_entry.clockIn).toLocaleTimeString()}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'End Time: ' + (time_entry.clockOut ? new Date(time_entry.clockOut).toLocaleTimeString() : 'N/A')}</Text>
                </View>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{'Shift Description: ' + (time_entry.description ?? 'No description')}</Text>
                </View>
              </View>
              
            </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.acceptButton} 
              onPress={validateAndApprove}
            >
                
              <Text style={styles.buttonText}>Approve</Text>
             
            </TouchableOpacity>
          </View>
        </View>

    </View>
    </Modal>
);

};

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#d6ccfe',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 100,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#cde4b3',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 100,
    alignItems: 'center',
  },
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
export default ApproveTimeEntryModal;