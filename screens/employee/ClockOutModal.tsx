import React, { useState, useEffect } from 'react';
import {
  Modal, 
  View,
  Text,
  StyleSheet, 
  Pressable, 
  TextInput, 
  ActivityIndicator ,
  TouchableOpacity,
  Alert

} from 'react-native';
import { useTasks } from '../../hooks/useTasks';
import  MultiSelector  from '../../components/MultiSelector';
import { useTimeManagement } from '../../hooks/useTimeManagement';


interface ClockOutModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  description: string;
  setDescription: (desc: string) => void;
  loading?: boolean;
  selectedTasks: string[];
  setSelectedTasks: (ids: string[]) => void;
  userId: string;
  maxWeeklyHours: number;
  clockOutWithDetails: (taskIds: string[], description: string) => Promise<void>;
}

const ClockOutModal: React.FC<ClockOutModalProps> = ({
  visible,
  onClose,
  onConfirm,
  description,
  setDescription,
  selectedTasks,
  setSelectedTasks,
  clockOutWithDetails,
}) => {
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  
  const { tasks, loading: tasksLoading, error: tasksError } = useTasks();

  // Reset the modal everytime it appears
  useEffect(() => {
    if (visible) resetForm();
  }, [visible]);
    
  
  const resetForm = () => { 
    setSelectedTasks([]);
    setDescription('');
    setError('');
  };

  const validateAndSave = async () => {
    setError('');

    // Task validation
    if (!selectedTasks || selectedTasks.length === 0) {
      setError('Please select at least one task.');
      return;
    }

    
    setIsLoading(true);

    try {
      const trimmedDesc = description.trim();
      await clockOutWithDetails(selectedTasks, trimmedDesc); 
      setSelectedTasks([]);
      setDescription('');


      // Call onConfirm with the saved entry
      onConfirm();
      
    } catch (e: any) {
      console.error('Error in validateAndSave:', e);
      setError(e.message || 'Failed to clock out');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Clock Out</Text>

            {/* Task Multi Selection */}
            <View style={styles.input}>
              <Text style={styles.label}>Task(s):</Text>
              {tasksLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#3b82f6" />
                  <Text style={styles.loadingText}>Loading tasks...</Text>
                </View>
              ) : tasksError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{tasksError}</Text>
                  <TouchableOpacity onPress={() => useTasks().refreshTasks()} style={styles.retryButton}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : tasks.length === 0 ? (
                <Text style={styles.noTasksText}>No tasks available</Text>
              ) : (
                <MultiSelector
                  items={tasks}
                  selectedIds={selectedTasks}
                  setSelectedIds={setSelectedTasks}
                  getId={(task) => task.id}
                  getLabel={(task) => task.name}
                />
                  )}
            </View>

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter shift details..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {/* Error */}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.buttonContainer}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>

            <Pressable 
              style={[styles.button, styles.confirmButton]} 
              onPress={validateAndSave}
              disabled={ tasksLoading || isLoading}
            >
              <Text style={styles.buttonText}>Yes, Clock Out</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  error: { color: '#ef4444', marginBottom: 12 },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  loadingText: {
    marginLeft: 8,
    color: '#6b7280',
  },

  errorContainer: {
    padding: 8,
  },
  errorText: {
    color: '#ef4444',
    marginBottom: 8,
  },

  retryButton: {
    backgroundColor: '#3b82f6',
    padding: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  noTasksText: {
    color: '#6b7280',
    padding: 8,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    alignItems: 'stretch',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: '#1f2937',
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 6,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginBottom: 16,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  input: {
    height: 80,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#d1d5db',
  },
  confirmButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default ClockOutModal;
