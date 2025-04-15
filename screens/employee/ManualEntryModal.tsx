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
} from 'react-native';
import Button from '../../components/Button';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';  // date picker styles
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import { FontAwesome5 } from '@expo/vector-icons';
import { TimeEntry } from '../../services/TimeEntry';
import axios from 'axios';
import { clockIn, clockOut } from '@/database/timeService';

// Dummy list of available tasks remains for visual purposes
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

// Update the API endpoint to use the createtime route
const API_URL = 'http:/10.41.25.234:3000/time/createtime';

interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (entry: TimeEntry) => void;
  userId: string; 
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
  const [task, setTask] = useState<string>('');
  
  // UI toggles
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showClockInPicker, setShowClockInPicker] = useState<boolean>(false);
  const [showClockOutPicker, setShowClockOutPicker] = useState<boolean>(false);
  const [showTaskDropdown, setShowTaskDropdown] = useState<boolean>(false);
  
  useEffect(() => {
    if (visible) {
      resetForm();
    }
  }, [visible]);

  const resetForm = () => {
    const now = new Date();
    const defaultClockOut = new Date(now);
    defaultClockOut.setHours(now.getHours() + 8);
    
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
  
  const combineDateTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours());
    combined.setMinutes(time.getMinutes());
    return combined;
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString([], { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleDateSelect = (day: any) => {
    const newDate = new Date(day.timestamp);
    setSelectedDate(newDate);
    setShowCalendar(false);
  };

  const handleClockInChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') setShowClockInPicker(false);
    if (selectedTime) setClockInTime(selectedTime);
  };

  const handleClockOutChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') setShowClockOutPicker(false);
    if (selectedTime) setClockOutTime(selectedTime);
  };

  const calculateDuration = (): number => {
    const fullClockIn = combineDateTime(selectedDate, clockInTime);
    const fullClockOut = combineDateTime(selectedDate, clockOutTime);
    return Math.round((fullClockOut.getTime() - fullClockIn.getTime()) / 1000);
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  // Submit entry using the createtime route
  const submitTimeEntry = async (entry: TimeEntry): Promise<void> => {
    try {
      // Transform our manual entry to match the createtime route payload:
      // For a manual entry, we assume it's a fully completed shift.
      const payload = {
        userId: entry.userId,
        clockInTime: entry.clockIn.toString(),  // entry.clockIn is a Date
        isClockedIn: false,                         // manual entry is complete
        clockOutTime: entry.clockOut?.toString(), // entry.clockOut is a Date
        hours_worked: null                          // We can leave this null or calculate it if needed
      };

      // Note: if your createtime route doesn't expect description/taskId,
      // you may consider storing those separately if needed.
      const response = await axios.post(API_URL, payload);

      if (response.status !== 201) {
        throw new Error('Failed to save time entry');
      }
      return;
    } catch (error) {
      console.error('Error submitting time entry:', error);
      throw error;
    }
  };

  const validateAndSave = async () => {
    try {
      setError('');

      const fullClockIn = combineDateTime(selectedDate, clockInTime);
      const fullClockOut = combineDateTime(selectedDate, clockOutTime);

      if (fullClockOut <= fullClockIn) {
        setError('Clock out time must be after clock in time');
        return;
      }
      if (!selectedTaskId) {
        setError('Please select a task');
        return;
      }

      const durationSeconds = calculateDuration();
      if (durationSeconds > 24 * 60 * 60) {
        setError('Shift duration exceeds 24 hours. Please verify times.');
        return;
      }

      // Build our manual entry using our TimeEntry interface
      const timeEntry: TimeEntry = {
        id: 0,  // set to 0 (or omit if your API assigns the ID)
        userId: userId,

        isClockedIn: 0,                      // For a manual entry, the shift is complete
 
        hours_worked: null,                  // You can compute this if needed
        duration: durationSeconds,
        createdAt: new Date().toISOString(), // or use fullClockIn if that makes sense
        updatedAt: new Date().toISOString(),
        description: description,
        tasks: task,


        clockIn: fullClockIn,
        clockOut: fullClockOut,
        taskId: selectedTaskId,

      };

      // Show loading indicator
      setIsLoading(true);
      await submitTimeEntry(timeEntry);
      onSave(timeEntry);  // Let the parent know a new entry was made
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

  const getTaskLabel = (taskId: string): string => {
    const task = AVAILABLE_TASKS.find(t => t.id === taskId);
    return task ? task.label : 'Select Task';
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={styles.modalContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <View style={styles.modalView}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <FontAwesome5 name="clock" size={18} color="#4b5563" />
            <Text style={styles.modalTitle}>Manual Time Entry</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <FontAwesome5 name="times" size={18} color="#4b5563" />
            </TouchableOpacity>
          </View>
          {/* Scrollable content */}
          <ScrollView style={styles.scrollArea} keyboardShouldPersistTaps="handled">
            <View style={styles.contentContainer}>
              {/* DATE */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date:</Text>
                <TouchableOpacity 
                  onPress={() => setShowCalendar(!showCalendar)}  
                  style={styles.customDateInput}
                >
                  <Text style={styles.inputText}>{formatDate(selectedDate)}</Text>
                  <FontAwesome5 name="calendar-alt" size={14} color="#4b5563" />
                </TouchableOpacity>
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
              </View>
              {/* CLOCK IN */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Clock In:</Text>
                <TouchableOpacity 
                  onPress={() => setShowClockInPicker(true)} 
                  style={styles.customTimeInput}
                >
                  <Text style={styles.timeText}>{formatTime(clockInTime)}</Text>
                  <FontAwesome5 name="clock" size={14} color="#4b5563" />
                </TouchableOpacity>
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
                      textColor="#000"
                      themeVariant="dark"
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
              </View>
              {/* CLOCK OUT */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Clock Out:</Text>
                <TouchableOpacity 
                  onPress={() => setShowClockOutPicker(true)} 
                  style={styles.customTimeInput}
                >
                  <Text style={styles.timeText}>{formatTime(clockOutTime)}</Text>
                  <FontAwesome5 name="clock" size={14} color="#4b5563" />
                </TouchableOpacity>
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
              </View>
              {/* TASK SELECTOR */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Task Performed:</Text>
                <TouchableOpacity
                  onPress={() => setShowTaskDropdown(!showTaskDropdown)}
                  style={styles.customPickerInput}
                >
                  <Text style={styles.pickerText}>
                    {selectedTaskId ? getTaskLabel(selectedTaskId) : 'Select Task'}
                  </Text>
                  <FontAwesome5 
                    name={showTaskDropdown ? "chevron-up" : "chevron-down"} 
                    size={14} 
                    color="#4b5563" 
                  />
                </TouchableOpacity>
                {showTaskDropdown && (
                  <View style={styles.dropdownContainer}>
                    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                      {AVAILABLE_TASKS.map(task => (
                        <TouchableOpacity 
                          key={task.id}
                          style={[
                            styles.dropdownItem,
                            selectedTaskId === task.id && styles.dropdownItemSelected
                          ]}
                          onPress={() => {
                            setSelectedTaskId(task.id);
                            setShowTaskDropdown(false);
                          }}
                        >
                          <Text style={[
                            styles.dropdownItemText,
                            selectedTaskId === task.id && styles.dropdownItemTextSelected
                          ]}>
                            {task.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
              {/* DESCRIPTION */}
              </View>

              {/* Task Dropdown */}
              {showTaskDropdown && (
                <View style={styles.dropdownContainer}>
                  <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                  {AVAILABLE_TASKS.map(task => (
                    <TouchableOpacity 
                      key={task.id}
                      style={[
                        styles.dropdownItem,
                        selectedTaskId === task.id && styles.dropdownItemSelected
                      ]}
                      onPress={() => {
                        setSelectedTaskId(task.id);
                        setShowTaskDropdown(false);
                      }}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        selectedTaskId === task.id && styles.dropdownItemTextSelected
                      ]}>
                        {task.label}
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
              {/* DURATION */}
              <View style={styles.durationContainer}>
                <Text style={styles.durationLabel}>Shift Duration:</Text>
                <Text style={styles.durationValue}>
                  {formatDuration(calculateDuration())}
                </Text>
              </View>
              {/* ERROR MESSAGE */}
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
              {/* ACTION BUTTONS */}
              <View style={styles.buttonRow}>

              {/* Action Buttons */}
              <View style={styles.durationContainer}>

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
                <Button 
                  title="Cancel" 
                  onPress={onClose}
                  color="#6b7280"
                  width="45%"
                />

                </ScrollView>
              </View>
            </View>
          </ScrollView>
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#3b82f6" />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalView: {
    width: '100%',
    maxWidth: 500,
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
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    textAlign: 'center',
    marginLeft: 8,
  },
  closeButton: { padding: 4 },
  scrollArea: { },
  contentContainer: { padding: 16 },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 14, fontWeight: '500', color: '#4b5563', marginBottom: 6 },
  customDateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
  },
  customTimeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
  },
  inputText: { fontSize: 14, color: '#1f2937' },
  timeText: { fontSize: 14, color: '#1f2937' },
  calendarContainer: {
    marginTop: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  pickerContainer: { marginTop: 8, alignItems: 'center' },
  customPickerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
  },
  pickerText: { fontSize: 14, color: '#1f2937' },
  dropdownContainer: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  dropdownItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  dropdownItemText: { fontSize: 14, color: '#4b5563' },
  dropdownItemSelected: { backgroundColor: '#ebf5ff' },
  dropdownItemTextSelected: { color: '#3b82f6', fontWeight: 'bold' },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#f9fafb',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  charCount: { fontSize: 12, color: '#6b7280', textAlign: 'right', marginTop: 4 },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  durationLabel: { fontSize: 14, fontWeight: '500', color: '#0369a1', marginRight: 6 },
  durationValue: { fontSize: 14, fontWeight: 'bold', color: '#0369a1' },
  errorText: { color: '#ef4444', marginBottom: 14, fontSize: 13 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  loadingOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ManualEntryModal;
