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
import { TimeEntry } from '../models/TimeEntry'
import { Task } from '../models/Task'
import axios from 'axios';
import { createManualEntry, getTasks } from '@/services/userHomeScreen/timeEntryService';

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

interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (entry: TimeEntry) => void;
  userId: string; // User ID from authentication
}

const ManualEntryModal: React.FC<ManualEntryModalProps> = ({ 
  visible, 
  onClose, 
  onSave,
  userId 
}) => {
  // Form state
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [clockInTime, setClockInTime] = useState<Date>(new Date());
  const [clockOutTime, setClockOutTime] = useState<Date>(new Date());
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentTasks, setCurrentTasks] = useState<any[]>([]);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // UI state for date & time pickers
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showClockInPicker, setShowClockInPicker] = useState<boolean>(false);
  const [showClockOutPicker, setShowClockOutPicker] = useState<boolean>(false);
  const [showTaskDropdown, setShowTaskDropdown] = useState<boolean>(false);
  

  // Reset form when modal is opened
  useEffect(() => {

    const loadData = async () => {
      resetForm();
      loadTasks();
    }

    if (visible) {
      loadData();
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
  const resetForm = async () => {
    const now = new Date();
    // Set clock out 8 hours after clock in by default
    const defaultClockOut = new Date(now);
    defaultClockOut.setHours(now.getHours() + 8);

    const tasks = await getTasks();
    console.log(`fetched tasks ${tasks}`);

    setSelectedDate(new Date());
    setClockInTime(now);
    setClockOutTime(defaultClockOut);
    setSelectedTaskId('');
    setDescription('');
    setError('');
    setShowCalendar(false);
    setShowClockInPicker(false);
    setShowClockOutPicker(false);
    setShowTaskDropdown(false);
  };
  
  // Create time + date combinations
  const combineDateTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours());
    combined.setMinutes(time.getMinutes());
    return combined;
  };

  // Format date for display
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString([], { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Format time for display
  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Handle date selection from calendar
  const handleDateSelect = (day: any) => {
    const newDate = new Date(day.timestamp);
    setSelectedDate(newDate);
    setShowCalendar(false);
  };

  // Handle clock in time change
  const handleClockInChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowClockInPicker(false);
    }
    
    if (selectedTime) {
      setClockInTime(selectedTime);
    }
  };

  // Handle clock out time change
  const handleClockOutChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowClockOutPicker(false);
    }
    
    if (selectedTime) {
      setClockOutTime(selectedTime);
    }
  };

  // Calculate duration in minutes
  const calculateDuration = (): number => {
    const fullClockIn = combineDateTime(selectedDate, clockInTime);
    const fullClockOut = combineDateTime(selectedDate, clockOutTime);
    return Math.round((fullClockOut.getTime() - fullClockIn.getTime()) / (1000 * 60));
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
      
      // Create combined date/time objects for submission
      const fullClockIn = combineDateTime(selectedDate, clockInTime);
      const fullClockOut = combineDateTime(selectedDate, clockOutTime);
      
      // Validation checks
      if (fullClockOut <= fullClockIn) {
        setError('Clock out time must be after clock in time');
        return;
      }

      if (!selectedTask) {
        setError('Please select a task');
        return;
      }

      // Calculate duration in seconds
      const durationMs = fullClockOut.getTime() - fullClockIn.getTime();
      const durationSeconds = Math.floor(durationMs / 1000);
      
      // Check if shift is unreasonably long
      if (durationSeconds > 24 * 60 * 60) {
        setError('Shift duration exceeds 24 hours. Please verify times.');
        return;
      }

      // Create time entry object

      const now = new Date();

      const timeEntry: TimeEntry = {
        id: -1,
        clockIn: fullClockIn.toISOString(),
        clockOut: fullClockOut.toISOString(),
        isClockedIn: 0,
        taskId: selectedTask.name, 
        description: description.trim(),
        userId: "2", // From props
        duration: durationSeconds,
        approvalStatus: 'pending',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };

      // Show loading indicator
      setIsLoading(true);

      // Send to backend
      await submitTimeEntry(timeEntry);
      
      // Save entry locally via callback
      onSave(timeEntry);
      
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
  const submitTimeEntry = async (entry: TimeEntry) => {
    try {
      const response = await createManualEntry(entry);
      
      //if (response.status !== 201) {
      //  throw new Error('Failed to save time entry');
     // }
      
      return;
    } catch (error) {
      console.error('Error submitting time entry:', error);
      throw error;
    }
  };

  // Get task label from id
  const getTaskLabel = (taskId: string): string => {
    const task = currentTasks.find(t => t.id === taskId);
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
              <Text style={styles.modalTitle}>Manual Time Entry</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <FontAwesome5 name="times" size={20} color="#4b5563" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer} contentContainerStyle={styles.formContentContainer}>
              {/* Date Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date:</Text>
                <TouchableOpacity 
                  onPress={() => setShowCalendar(!showCalendar)}  
                  style={styles.customDateInput}
                >
                  <Text style={styles.inputText}>{formatDate(selectedDate)}</Text>
                  <FontAwesome5 name="calendar-alt" size={16} color="#4b5563" />
                </TouchableOpacity>
              </View>

              {/* Calendar View */}
              {showCalendar && (
                <View style={styles.calendarContainer}>
                  <Calendar
                    onDayPress={handleDateSelect}
                    markedDates={{
                      [selectedDate.toISOString().split('T')[0]]: {
                        selected: true,
                        selectedColor: '#3b82f6'
                      }
                    }}
                    theme={{
                      selectedDayBackgroundColor: '#3b82f6',
                      todayTextColor: '#3b82f6',
                      arrowColor: '#3b82f6',
                    }}
                  />
                </View>
              )}

              {/* Clock In Time Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Clock In:</Text>
                <TouchableOpacity 
                  onPress={() => setShowClockInPicker(true)} 
                  style={styles.customTimeInput}
                >
                  <Text style={styles.timeText}>{formatTime(clockInTime)}</Text>
                  <FontAwesome5 name="clock" size={16} color="#4b5563" />
                </TouchableOpacity>
              </View>

              {/* Show Clock In Picker */}
              {showClockInPicker && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    testID="clockInPicker"
                    value={clockInTime}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleClockInChange}
                    style={{width: 300}}
                  />
                  {Platform.OS === 'ios' && (
                    <Button
                      title="Confirm Time"
                      onPress={() => setShowClockInPicker(false)}
                      color="#3b82f6"
                      width="50%"
                    />
                  )}
                </View>
              )}

              {/* Clock Out Time Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Clock Out:</Text>
                <TouchableOpacity 
                  onPress={() => setShowClockOutPicker(true)} 
                  style={styles.customTimeInput}
                >
                  <Text style={styles.timeText}>{formatTime(clockOutTime)}</Text>
                  <FontAwesome5 name="clock" size={16} color="#4b5563" />
                </TouchableOpacity>
              </View>

              {/* Show Clock Out Picker */}
              {showClockOutPicker && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    testID="clockOutPicker"
                    value={clockOutTime}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleClockOutChange}
                    style={{width: 300}}
                  />
                  {Platform.OS === 'ios' && (
                    <Button
                      title="Confirm Time"
                      onPress={() => setShowClockOutPicker(false)}
                      color="#3b82f6"
                      width="50%"
                    />
                  )}
                </View>
              )}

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
                  title={isLoading ? "Saving..." : "Save Entry"}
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

export default ManualEntryModal;