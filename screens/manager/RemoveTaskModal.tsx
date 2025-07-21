// components/RemoveTaskModal.tsx
import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator, FlatList, Pressable } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { Task } from '../../models/Task';
import taskService from '../../services/taskService';

// Props that are passed to the modal
interface RemoveTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onDelete: (deletedTask: Task) => void;
  tasks: Task[];
}

const RemoveTaskModal: React.FC<RemoveTaskModalProps> = ({ 
  visible, 
  onClose,
  onDelete,
  tasks, 
}) => {
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');


// Reset the selected task each time the modal is brought up
useEffect(() =>{
  if (visible) resetSelection();
}, [visible]);

const resetSelection = () => {
  setSelectedTask(null);
};


const validateAndDelete = async () => {
  setError('');

  // Validate Selection
  if(!selectedTask) return setError('Please select a task.');

  // Task chosen to be deleted identified by the task id
  const taskToDelete = tasks.find((task) => task.id === selectedTask);

  if (!taskToDelete) return setError('Selected task not found.');

  setIsLoading(true);

  try {
    await taskService.deleteTask(selectedTask);

    // Call onDelete with the saved deleted Task
    onDelete(taskToDelete);

    // Close the modal
    onClose();
    
    } catch (e: any) {
        console.error('Error in validateAndDelete:', e);
        setError(e.message || 'Failed to create a task');
    } finally {
        setIsLoading(false);
    }

};

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Remove Task</Text>
          <Text style={styles.modalText}>Select a task to remove</Text>

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <View style={styles.card}>
            <View style={styles.taskContainer}>
              <FontAwesome5 name="tasks" size={26} color="#515151" />
              <Text style={styles.taskName}>Select Task</Text>
            </View>

            {/* Task List */}
            {tasks.map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[
                  styles.card,
                  selectedTask === task.id && styles.selectedTaskItem
                ]}
                onPress={() => setSelectedTask(task.id)}
              >
                <View style={styles.topRow}>
                  <View style={styles.taskRow}>
                    <FontAwesome5 name='tasks' size={30} color='#515151' />
                    <Text style={styles.taskName}>{task.name}</Text>
                  </View>
                </View>

                <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{task.description}</Text>
                </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.acceptButton} 
              onPress={validateAndDelete}
            >
                
              <Text style={styles.buttonText}>Remove</Text>
             
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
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

export default RemoveTaskModal;
