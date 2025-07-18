// screens/AddTaskModal.tsx
import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { Task } from '../../models/Task';
import taskService from '../../services/taskService';

//TO DO: Add and remove tasks from sqlite 


// Props that are passed to the modal
interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (newTask: Task) => void;
  taskId: string;
  setTaskId:(taskId: string) => void;
  taskName: string;
  setTaskName: (taskName: string) => void; 
  taskDescription: string;
  setDescription: (desc: string) => void;

}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ 
  visible, 
  onClose, 
  onAdd,
  taskId,
  taskName,
  setTaskName,
  taskDescription,
  setDescription,
}) => {
  // State for the task name input
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  //////////////////////////////////


  useEffect(() => {
    if(visible) resetModal();
  }, [visible]);

  const resetModal = () => {
    // Clear Name and Description
    setTaskName('');
    setDescription('');
  }

  //Placeholder ID generator
  function generateTaskId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 7; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    id += chars[randomIndex];
  }
  return id;
}
  /////////////////////////////////////////////

  const validateAndSave = async () => {
    setError('');

    // Validate the required fields
    if(!taskName) return setError('Please give the task a name.')
    if(!taskDescription) return setError('Please describe the task.')
    
    setIsLoading(true);
    
    try {

      //Create the new task
      const newTask = {
        id: generateTaskId(),
        name: taskName,
        description: taskDescription
      };

      console.log('Sending new task:', newTask);

      const savedTask = await taskService.createTask(newTask);
      console.log('Saved Task: ', savedTask);

      //Call onAdd with the saved Task
      onAdd(savedTask);

      //Close the modal
      onClose();

      
    } catch (e: any) {
        console.error('Error in validateAndSave:', e);
        setError(e.message || 'Failed to create a task');
    } finally {
        setIsLoading(false);
    }
    
  };




  return (
    <Modal visible={visible} transparent animationType="slide" >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add New Task</Text>
          <Text style={styles.modalText}>Enter new task information</Text>

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <View style={styles.card}>
            <View style={styles.taskContainer}>
              <FontAwesome5 name="tasks" size={26} color="#515151" />
              <Text style={styles.taskName}>New Task</Text>
            </View>

            <View style={styles.inputContainer}>
              <FontAwesome5 name="clipboard" size={16} color="#515151" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Task Name"
                value={taskName}
                onChangeText={setTaskName}
              />
            </View>

            <View style={styles.inputContainer}>
              <FontAwesome5 name="file-alt" size={16} color="#515151" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Task Description"
                value={taskDescription}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.acceptButton} 
              onPress={validateAndSave}
            >
                
             
                <Text style={styles.buttonText}>Add</Text>
             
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#000',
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

export default AddTaskModal;
