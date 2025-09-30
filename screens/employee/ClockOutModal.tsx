import React, { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, TextInput, ActivityIndicator, TouchableOpacity, Alert, } from 'react-native';
import MultiSelector from '@/components/MultiSelector';
import { TimeEntry } from '@/models/TimeEntry';
import { Task } from '@/models/Task';
import { useTasks, useClockOut } from '@/hooks/useTimeEntry';

interface ClockOutModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  description: string;
  setDescription: (desc: string) => void;
  selectedTasks: string[];
  setSelectedTasks: (ids: string[]) => void;
  userId: string;
  maxWeeklyHours: number;
  activeShift: TimeEntry | null; 
}

const ClockOutModal: React.FC<ClockOutModalProps> = ({
  visible,
  onClose,
  onConfirm,
  description,
  setDescription,
  selectedTasks,
  setSelectedTasks,
  activeShift, // Active shift passed from UserHomeScreen
}) => {
  const [error, setError] = useState('');

  // Fetch available tasks using React Query
  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useTasks();

  // Clock out mutation using React Query
  const clockOutMutation = useClockOut();

  // Reset the modal everytime it appears
  useEffect(() => {
    if (visible) {
      console.log('[ClockOutModal] Modal opened, resetting form to initial state');
      resetForm();
    }
  }, [visible]);

  // Reset all form fields and error state to initial values
  const resetForm = () => {
    setSelectedTasks([]); 
    setDescription(''); 
    setError(''); 
    console.log('[ClockOutModal] Form reset');
  };

  // Validate form inputs and perform clock out operation
  const validateAndSave = async () => {
    console.log('[ClockOutModal] Starting clock out validation and save process');
    setError('');

    // Validate that at least one task is selected
    if (!selectedTasks || selectedTasks.length === 0) {
      console.error('[ClockOutModal] Validation failed: No tasks selected');
      setError('Please select at least one task.');
      return;
    }

    // Validate that there is an active shift to clock out
    if (!activeShift) {
      console.error('[ClockOutModal] Validation failed: No active shift found');
      setError('No active shift found.');
      return;
    }

    // Validate that active shift has required entryId
    if (!activeShift.entryId) {
      console.error('[ClockOutModal] Validation failed: Active shift missing entryId');
      setError('Invalid shift data. Please try again.');
      return;
    }

    try {
      const trimmedDescription = description.trim();
      console.log(`[ClockOutModal] Validation passed: Attempting to clock out entry: ${activeShift.entryId} with ${selectedTasks.length} tasks`);

      // Perform clock out mutation with entry ID, selected tasks, and description
      await clockOutMutation.mutateAsync({
        entryId: activeShift.entryId,
        taskIds: selectedTasks,
        description: trimmedDescription,
      });

      console.log('[ClockOutModal] Clock out successful');
      
      // Reset form on success and close modal
      resetForm(); 
      onConfirm(); 
    } catch (error: any) {
      console.error('[ClockOutModal] Clock out error:', error);

      setError(error.message || 'Failed to clock out. Please try again.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Clock Out</Text>

          {/* Task Multi Selection */}
          <Text style={styles.label}>Task(s):</Text>

          {/* Loading while fetching tasks from backend */}
          {tasksLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#0000ff" />
              <Text style={styles.loadingText}>Loading tasks...</Text>
            </View>
          ) : tasksError ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Failed to load tasks</Text>
              <TouchableOpacity
                onPress={() => {
                  console.log('[ClockOutModal] Manual retry requested');
                }}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (tasks as Task[]).length === 0 ? (
            <Text style={styles.noTasksText}>No tasks available</Text>
          ) : (
            <MultiSelector<Task>
              items={tasks}
              selectedIds={selectedTasks} 
              setSelectedIds={setSelectedTasks} 
              getId={(item: Task) => item.id} 
              getLabel={(item: Task) => item.name} 
              label="Select tasks you worked on" 
            />
          )}

          {/* Description */}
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

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                console.log('[ClockOutModal] Clock out cancelled by user');
                resetForm(); 
                onClose(); 
              }}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>

            <Pressable
              style={[
                styles.button, 
                styles.confirmButton,
                clockOutMutation.isPending && styles.disabledButton
              ]}
              onPress={validateAndSave}
              disabled={clockOutMutation.isPending}
            >
              {/* Loading indicator */}
              {clockOutMutation.isPending ? (
                <View style={styles.loadingButtonContent}>
                  <ActivityIndicator size="small" color="white" />
                  <Text style={[styles.buttonText, styles.loadingButtonText]}>
                    Clocking Out...
                  </Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Yes, Clock Out</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  disabledButton: {
    backgroundColor: '#9ca3af', 
    opacity: 0.7,
  },
  loadingButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  loadingButtonText: {
    marginLeft: 8,
  },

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
