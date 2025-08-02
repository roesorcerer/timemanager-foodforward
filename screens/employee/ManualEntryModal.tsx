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
  FlatList
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { FontAwesome5 } from '@expo/vector-icons';
import Button from '../../components/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import { TimeEntry } from '../../models/TimeEntry';
import timeService from '../../services/timeService';
import { useTasks } from '../../hooks/useTasks';
import { useTimeManagement } from '../../hooks/useTimeManagement';
import  MultiSelector  from '../../components/MultiSelector';



interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  taskId: string;
  setTaskId: (taskId: string) => void;
  onSave: (entry: TimeEntry) => void;
  userId: string;
  shiftId: string;
  description: string;
  setDescription: (desc: string) => void;
}

const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  visible,
  onClose,
  onSave,
  userId,
  shiftId,
  taskId,
  setTaskId,
  description,
  setDescription,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [clockInTime, setClockInTime] = useState(new Date());
  const [clockOutTime, setClockOutTime] = useState(new Date());
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showClockInPicker, setShowClockInPicker] = useState<boolean>(false);
  const [showClockOutPicker, setShowClockOutPicker] = useState<boolean>(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  
  


  const { tasks, loading: tasksLoading, error: tasksError } = useTasks();
  const { createManualEntry } = useTimeManagement(userId);

  

  useEffect(() => {
    if (visible) resetForm();
  }, [visible]);
  

  const resetForm = () => {
    // Set date to today
    setSelectedDate(new Date());
    
    // Set default clock-in time to 8:00 AM
    const now = new Date();
    const defaultIn = new Date(now);
    defaultIn.setHours(8, 0, 0, 0);
    setClockInTime(defaultIn);
    
    // Set default clock-out time to 12:00 PM
    const defaultOut = new Date(defaultIn);
    defaultOut.setHours(12, 0, 0, 0);
    setClockOutTime(defaultOut);
    
    // Clear other fields
    setTaskId('');
    setSelectedTaskIds([]);
    setDescription('');
    setError('');
    setShowCalendar(false);
    setShowClockInPicker(false);
    setShowClockOutPicker(false);
    
  };

  const combineDateTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes());
    return combined;
  };

  const formatDate = (date: Date) => date.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'}); // UTC to ensure proper calendar function
  const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });

  const handleClockInChange = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowClockInPicker(false);
    if (selected) setClockInTime(selected);
  };
  const handleClockOutChange = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowClockOutPicker(false);
    if (selected) setClockOutTime(selected);
  };

  const calculateDuration = (): number => {
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);
    return Math.max(0, Math.floor((outDT.getTime() - inDT.getTime()) / 1000));
  };

  // Remove whitespace
  const trimDescription = (description: string): string => {
  return description.trim();
};


// Convert calendar's UTC timestamp to local date without shifting the day.
const fixCalendarDate = (timestamp: number): Date => {
  const utcDate = new Date(timestamp);
  return new Date(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth(),
    utcDate.getUTCDate()
  );
};



  const validateAndSave = async () => {
    setError('');
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);

    // Prevent selecting a date in the future
    const currentDate = new Date();
    if (inDT > currentDate) return setError('Future date selected.');
    
    // Validate required fields
    if (outDT <= inDT) return setError('Clock-out must be after clock-in.');
    if (!taskId) return setError('Please select a task.');


    
    setIsLoading(true);
    try {
      // Calculate duration first
      const duration = calculateDuration();
      const hoursWorked = Number((duration / 3600).toFixed(2)); // Convert seconds to hours, rounded to 2 decimal places

      
      const trimmedDesc = trimDescription(description);

      // Create the complete time entry in one go
      const timeEntry = {
        userId,
        clockIn: inDT.toISOString(),
        clockOut: outDT.toISOString(),
        isClockedIn: 0,
        duration: duration,
        hours_worked: hoursWorked,
        taskId: taskId,
        description: trimmedDesc,
        approvalStatus: 'pending' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        selectedTaskIds, // Send the tasks to the backend for time_entry_performed_tasks population
      };

      console.log('Sending time entry:', timeEntry);

      const savedEntry = await createManualEntry(timeEntry); 
      console.log('Saved entry:', savedEntry);

      // Call onSave with the saved entry
      onSave(savedEntry);
      
      // Close the modal
      onClose();
      
    } catch (e: any) {
      console.error('Error in validateAndSave:', e);
      setError(e.message || 'Failed to create time entry');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Clock Out & Task</Text>
            <TouchableOpacity onPress={onClose}><FontAwesome5 name="times" size={20} /></TouchableOpacity>
          </View>
          <View style={styles.body}>
            {/* Date */}
            <TouchableOpacity style={styles.input} onPress={() => setShowCalendar(!showCalendar)}>
              <Text style={styles.inputText}>{formatDate(selectedDate)}</Text>
              <FontAwesome5 name="calendar-alt" />
            </TouchableOpacity>
            {showCalendar && (
              <Calendar onDayPress={(d: { timestamp: number  }) => { setSelectedDate(fixCalendarDate(d.timestamp)); setShowCalendar(false);}} markedDates={{ [selectedDate.toISOString().split('T')[0]]: { selected: true } }} />)}
            {/* Clock In */}
            <TouchableOpacity style={styles.input} onPress={() => setShowClockInPicker(true)}>
              <Text style={styles.inputText}>In: {formatTime(clockInTime)}</Text><FontAwesome5 name="clock" />
            </TouchableOpacity>
            {showClockInPicker && <DateTimePicker value={clockInTime} mode="time" display="default" onChange={handleClockInChange} />}
            {/* Clock Out */}
            <TouchableOpacity style={styles.input} onPress={() => setShowClockOutPicker(true)}>
              <Text style={styles.inputText}>Out: {formatTime(clockOutTime)}</Text><FontAwesome5 name="clock" />
            </TouchableOpacity>
            {showClockOutPicker && <DateTimePicker value={clockOutTime} mode="time" display="default" onChange={handleClockOutChange} />}
            {/* Task Picker */}
            <View style={styles.input}>
              <Text style={styles.label}>Task</Text>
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
                <Picker
                  selectedValue={taskId}
                  onValueChange={(itemValue) => setTaskId(itemValue)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Task..." value="" />
                  {tasks.map(task => (
                    <Picker.Item key={task.id} label={task.name} value={task.id} />
                  ))}
                </Picker>
              )}
            </View>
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
                  selectedIds={selectedTaskIds}
                  setSelectedIds={setSelectedTaskIds}
                  getId={(task) => task.id}
                  getLabel={(task) => task.name}
                />
                  )}
            </View>


            {/* Description */}
            <TextInput style={[styles.input, styles.textArea]} placeholder="Shift Comments..." value={description} onChangeText={setDescription} multiline numberOfLines={3} />
            {/* Error */}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
          <View style={styles.footer}>
            <Button title="Cancel" onPress={onClose} color="#6b7280" width="45%" />
            <Button title={isLoading ? 'Saving...' : 'Save'} onPress={validateAndSave} color="#3b82f6" width="45%" />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modal: { width: '100%', backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: '#f3f4f6' },
  title: { fontSize: 16, fontWeight: '600' },
  body: { padding: 16 },
  input: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, marginBottom: 12, backgroundColor: '#f9fafb' },
  inputText: { fontSize: 14 },
  textArea: { height: 80, textAlignVertical: 'top' },
  picker: { width: '100%' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, backgroundColor: '#f9fafb' },
  error: { color: '#ef4444', marginBottom: 12 },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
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
});

export default ManualEntryModal;
