// components/RemoveEmployeeModal.tsx
import React, { useState } from 'react';
import { View, Text, Pressable, FlatList, Modal, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { User } from '../../models/Users';

interface RemoveEmployeeModalProps {
  visible: boolean;
  employees: User[];
  onClose: () => void;
  onConfirm: (employeeId: string | number) => void;
}

const RemoveEmployeeModal: React.FC<RemoveEmployeeModalProps> = ({ visible, employees, onClose, onConfirm 
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRemove = async () => {
    if (selectedEmployee === null) {
      setError('Please select an employee to remove');
      return;
    }

    setLoading(true);
    try {
      await onConfirm(selectedEmployee);
      setSelectedEmployee(null);
      setError(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Remove Employee</Text>
          <Text style={styles.modalText}>Select an employee to remove</Text>
          

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <View style={styles.card}>
            <View style={styles.taskContainer}>
              <FontAwesome5 name="user" size={26} color="#515151" />
              <Text style={styles.taskName}>Select Employee</Text>
            </View>

          <FlatList
            data={employees}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.taskItem,
                  selectedEmployee === item.id && styles.selectedTaskItem
                ]}
                onPress={() => setSelectedEmployee(item.id)}
              >
                <FontAwesome5 name="user" size={16} style={styles.taskIcon} />
                <View>
                  <Text style={styles.taskItemText}>{item.name}</Text>
                </View>
              </Pressable>
            )}
            style={styles.taskList}
          />
        </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={handleRemove}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.buttonText}>Remove</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      width: '90%',
      backgroundColor: '#fff',
      padding: 20,
      borderRadius: 10,
      alignItems: 'center',
    },
    modalTitle: {
      color: '#030303',
      fontSize: 18,
      fontWeight: '800',
      lineHeight: 24,
      marginBottom: 4,
    },
    modalText: {
      color: '#3d3d3d',
      fontSize: 13,
      lineHeight: 18,
      marginBottom: 16,
    },
    errorText: {
      color: '#ef4444',
      fontSize: 14,
      marginBottom: 12,
    },
    card: {
      width: '100%',
      marginVertical: 10,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: '#f9f4ee',
      borderRadius: 25,
      borderWidth: 2,
      borderColor: '#f4eef9',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    taskContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    taskName: {
      fontSize: 20,
      color: '#515151',
      marginLeft: 12,
    },
    taskList: {
      maxHeight: 200,
      width: '100%',
    },
    taskItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#fff',
      borderRadius: 8,
      padding: 12,
      marginBottom: 8,
    },
    selectedTaskItem: {
      backgroundColor: '#e2e8f0',
    },
    taskIcon: {
      marginRight: 8,
    },
    taskItemText: {
      fontSize: 14,
      color: '#030303',
    },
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
    buttonText: {
      fontSize: 14,
      fontWeight: '300',
      color: '#000',
    },
  });

export default RemoveEmployeeModal;
