import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform, 
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert
} from 'react-native';
import Button from '../components/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import { FontAwesome5 } from '@expo/vector-icons';
import { TimeEntry } from '../models/TimeEntry';
import axios from 'axios';
import { clockOutUser, getTasks } from '@/services/userHomeScreen/timeEntryService';
import { Task } from '../models/Task'

// Define available tasks
const AVAILABLE_TASKS = [
  { id: 'food-prep', label: 'Food Preparation' },
  { id: 'cooking', label: 'Cooking' },
  { id: 'serving', label: 'Serving' },
  { id: 'cleaning', label: 'Cleaning' },
  { id: 'inventory', label: 'Inventory Management' },
  { id: 'delivery', label: 'Food Delivery' },
  { id: 'admin', label: 'Administrative Tasks' },
  { id: 'other', label: 'Other' }
];

// Backend API URL - replace with your actual API endpoint
const API_URL = 'https://localhost:3000/api/timeEntries';

interface ClockOutModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  ClockInTime: Date | null;
  ShiftId: string,
  UserId: string; // User ID from authentication
}

const ClockOutModal: React.FC<ClockOutModalProps> = ({ 
  visible, 
  onClose, 
  onSave,
  UserId,
  ClockInTime,
  ShiftId
}) => {
  // Form state
  const [clockInTime, setClockInTime] = useState<Date>(new Date());
  const [clockOutTime, setClockOutTime] = useState<Date>(new Date());
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [shiftId, setShiftId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);



  // UI state for task picker
  const [showTaskDropdown, setShowTaskDropdown] = useState<boolean>(false);
  
  // Reset form when modal is opened
  useEffect(() => {
    if (visible) {
      resetForm();
      loadTasks();
    }
  }, [visible]);

  const loadTasks = async () => {
    try {
      const fetchedTasks = await getTasks(); 
      setTasks(fetchedTasks);
    } catch (err) {
      console.error("Failed to load tasks:", err);
    }
  };


  // Reset form to defaults
  const resetForm = () => {
    const now = new Date();
    
    setClockInTime(clockInTime);
    setClockOutTime(now);
    setSelectedTaskId('');
    setDescription('');
    setError('');
    setShowTaskDropdown(false);
    setShiftId(ShiftId);
    setUserId(UserId);
    calculateDuration();
  };
  
  // Calculate duration in minutes
  const calculateDuration = (): number => {

    return Math.round((clockOutTime.getTime() - clockInTime.getTime()) / (1000 * 60));
  };

  // Format duration for display
  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Validate form and save entry
  const validateAndSave = async () => {
    try {
      setError('');
    
      if (!selectedTask) {
        setError('Please select a task');
        return;
      }

      // Show loading indicator
      setIsLoading(true);
      
      //const success = await clockOut(shiftId,
      //                               clockInTime,
      //                               clockOutTime,
      //                               selectedTaskId,
      //                               userId );

      
      //if (!success) {
      //  throw "service failed to save entry";
     // }

      // Send to backend
      //await submitTimeEntry(timeEntry);

      if (selectedTask === null) {
        setError('Please select a task');
        return;
      }

      await clockOutUser("123", shiftId, clockOutTime, selectedTask.name, description)
      
      // Save entry locally via callback
      onSave();
      
      // Close modal
      onClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(`Failed to save entry: ${err.message}`);
      } else {
        setError('Failed to save entry: Unknown error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Submit time entry to backend
  const submitTimeEntry = async (entry: TimeEntry): Promise<void> => {
    try {
      const response = await axios.post(API_URL, entry);
      
      if (response.status !== 201) {
        throw new Error('Failed to save time entry');
      }
      
      return;
    } catch (error) {
      console.error('Error submitting time entry:', error);
      throw error;
    }
  };

  // Get task label from id
  const getTaskLabel = (taskId: string): string => {
    const task = AVAILABLE_TASKS.find(t => t.id === taskId);
    return task ? task.label : 'Select Task';
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <FontAwesome5 name="clock" size={22} color="#4b5563" />
              <Text style={styles.modalTitle}>Clock Out</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <FontAwesome5 name="times" size={20} color="#4b5563" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer} contentContainerStyle={styles.formContentContainer}>
              
              {/* Task Selector */}
              <Text style={styles.inputLabel}>Task Performed:</Text>
              <TouchableOpacity
                onPress={() => setShowTaskDropdown(!showTaskDropdown)}
                style={styles.customPickerInput}
              >
                <Text style={styles.pickerText}>
                  {selectedTask ? selectedTask.name : 'Select Task'}
                </Text>
                <FontAwesome5 
                  name={showTaskDropdown ? "chevron-up" : "chevron-down"} 
                  size={16} 
                  color="#4b5563" 
                />
              </TouchableOpacity>

              {showTaskDropdown && (
                <View style={styles.dropdownContainer}>
                  <ScrollView>
                    {tasks.map(task => (
                      <TouchableOpacity 
                        key={task.id}
                        style={[
                          styles.dropdownItem,
                          selectedTask?.id === task.id && styles.dropdownItemSelected
                        ]}
                        onPress={() => {
                          setSelectedTask(task);
                          setShowTaskDropdown(false);
                        }}
                      >
                        <Text style={[
                          styles.dropdownItemText,
                          selectedTask?.id === task.id && styles.dropdownItemTextSelected
                        ]}>
                          {task.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}


              {/* Description Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description:</Text>
                <TextInput
                  style={styles.descriptionInput}
                  placeholder="Enter shift details"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  maxLength={200}
                />
                <Text style={styles.charCount}>{description.length}/200</Text>
              </View>

              {/* Duration Display (calculated automatically) */}
              <View style={styles.durationContainer}>
                <Text style={styles.durationLabel}>Shift Duration:</Text>
                <Text style={styles.durationValue}>
                  {formatDuration(calculateDuration())}
                </Text>
              </View>

              {/* Error Messages */}
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>

              <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

                <Button 
                  title="Cancel" 
                  onPress={onClose}
                  color="#6b7280"
                  width="45%"
                  
                />
                <Button 
                  title={isLoading ? "Saving..." : "Confirm Clock Out"}
                  onPress={validateAndSave}
                  color="#3b82f6"
                  width="45%"
                  
                />

                </ScrollView>
              </View>
              
              {/* Loading Indicator */}
              {isLoading && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#3b82f6" />
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
    textAlign: 'center',
    marginLeft: 8,
  },
  closeButton: {
    padding: 4,
  },
  formContainer: {
    flex: 1,
  },
  formContentContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4b5563',
    marginBottom: 8,
  },
  customDateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
  },
  calendarContainer: {
    marginBottom: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  inputText: {
    fontSize: 16,
    color: '#1f2937',
  },
  customTimeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
  },
  customPickerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
  },
  pickerContainer: {
    marginBottom: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  dropdownContainer: {
    marginTop: -8,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dropdownItemSelected: {
    backgroundColor: '#ebf5ff',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#4b5563',
  },
  dropdownItemTextSelected: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 16,
    color: '#1f2937',
  },
  timeText: {
    fontSize: 16,
    color: '#1f2937',
  },
  pickerText: {
    fontSize: 16,
    color: '#1f2937',
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    textAlignVertical: 'top',
    minHeight: 100,
  },
  charCount: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
    marginTop: 4,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  durationLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0369a1',
    marginRight: 8,
  },
  durationValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0369a1',
  },
  errorText: {
    color: '#ef4444',
    marginBottom: 16,
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ClockOutModal;