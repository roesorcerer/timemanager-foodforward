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
  Pressable
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import Button from '@/components/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import MultiSelector from '@/components/MultiSelector';
import TimePicker from '@/components/TimePicker';
import { useTasks, useCreateManualEntry } from '@/hooks/useTimeEntry';
import { Task } from '@/models/Task';

interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  userId: string;
  description: string;
  setDescription: (desc: string) => void;
}

// Manual time entry modal for creating time entries with custom date/time ranges
// Uses ReactQuery for data fetching and mutations instead of context-based approach
// Validates input data and creates complete time entries with performed tasks
// Used by: EntriesScreen floating action button to add manual time entries
const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  visible,
  onClose,
  onSave,
  userId,
  description,
  setDescription,
}) => {
  // Form state management
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [clockInTime, setClockInTime] = useState(new Date());
  const [clockOutTime, setClockOutTime] = useState(new Date());
  const [error, setError] = useState<string>('');
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [activePicker, setActivePicker] = useState<'in' | 'out' | null>(null);

  // Fetch available tasks using React Query
  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useTasks();

  // Create manual entry mutation using React Query
  const createManualEntryMutation = useCreateManualEntry();

  // Reset form when modal becomes visible
  useEffect(() => {
    if (visible) {
      console.log('[ManualEntryModal] Modal opened, resetting form to initial state');
      resetForm();
    }
  }, [visible]);

  // Reset all form fields and error state to initial values
  const resetForm = () => {
    console.log('[ManualEntryModal] Form reset to default values');
    
    // Reset time picker state
    setActivePicker(null);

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
   
    // Clear other form fields
    setSelectedTasks([]);
    setDescription('');
    setError('');
    setShowCalendar(false);
  };

  // Combine date and time into a single DateTime object
  const combineDateTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes());
    return combined;
  };

  // Format date for display in date picker button
  const formatDate = (date: Date) => date.toLocaleDateString('en-US', {
    month: 'short', 
    day: 'numeric', 
    year: 'numeric', 
    timeZone: 'UTC'
  });

  // Format time for display in time picker buttons
  const formatTime = (date: Date) => date.toLocaleTimeString([], { 
    hour: 'numeric', 
    minute: '2-digit', 
    hour12: true 
  });

  // Calculate duration in seconds between clock in and clock out times
  const calculateDuration = (): number => {
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);
    return Math.max(0, Math.floor((outDT.getTime() - inDT.getTime()) / 1000));
  };

  // Remove leading/trailing whitespace from description
  const trimDescription = (description: string): string => {
    return description.trim();
  };

  // Convert calendar's UTC timestamp to local date without shifting the day
  const fixCalendarDate = (timestamp: number): Date => {
    const utcDate = new Date(timestamp);
    return new Date(
      utcDate.getUTCFullYear(),
      utcDate.getUTCMonth(),
      utcDate.getUTCDate()
    );
  };

  // Validate form inputs and create manual time entry
  const validateAndSave = async () => {
    console.log('[ManualEntryModal] Starting validation and save process');
    setError('');
    
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);

    // Prevent selecting a date in the future
    const currentDate = new Date();
    if (inDT > currentDate) {
      console.error('[ManualEntryModal] Validation failed: Future date selected');
      return setError('Future date selected.');
    }
   
    // Validate clock out is after clock in
    if (outDT <= inDT) {
      console.error('[ManualEntryModal] Validation failed: Clock-out must be after clock-in');
      return setError('Clock-out must be after clock-in.');
    }

    // Validate at least one task is selected
    if (selectedTasks.length === 0) {
      console.error('[ManualEntryModal] Validation failed: No tasks selected');
      return setError('Please select at least one task.');
    }

    try {
      // Calculate duration and hours worked
      const duration = calculateDuration();
      const hoursWorked = Number((duration / 3600).toFixed(2));
      const trimmedDesc = trimDescription(description);

      console.log(`[ManualEntryModal] Creating manual entry: ${inDT.toISOString()} to ${outDT.toISOString()}, duration: ${duration}s`);

      // Create the manual time entry using ReactQuery mutation
      await createManualEntryMutation.mutateAsync({
        userId,
        clockIn: inDT.toISOString(),
        clockOut: outDT.toISOString(),
        selectedTasks,
        description: trimmedDesc,
      });

      console.log('[ManualEntryModal] Manual entry created successfully');
      
      // Reset form and close modal on success
      resetForm();
      onSave();
     
    } catch (e: any) {
      console.error('[ManualEntryModal] Error creating manual entry:', e);
      setError(e.message || 'Failed to create time entry');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modal}>
          {/* Modal Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Manual Time Entry</Text>
            <TouchableOpacity onPress={onClose}>
              <FontAwesome5 name="times" size={20} />
            </TouchableOpacity>
          </View>

          {/* Modal Body */}
          <ScrollView style={styles.body}>
            {/* Date Selection */}
            <TouchableOpacity 
              style={styles.input} 
              onPress={() => setShowCalendar(!showCalendar)}
            >
              <Text style={styles.inputText}>{formatDate(selectedDate)}</Text>
              <FontAwesome5 name="calendar-alt" />
            </TouchableOpacity>
            
            {/* Calendar Display */}
            {showCalendar && (
              <Calendar 
                onDayPress={(d: { timestamp: number }) => { 
                  setSelectedDate(fixCalendarDate(d.timestamp)); 
                  setShowCalendar(false);
                }} 
                markedDates={{ 
                  [selectedDate.toISOString().split('T')[0]]: { selected: true } 
                }} 
              />
            )}

            {/* Clock In Time Selection */}
            <TouchableOpacity 
              style={styles.input} 
              onPress={() => setActivePicker('in')}
            >
              <Text style={styles.inputText}>In: {formatTime(clockInTime)}</Text>
              <FontAwesome5 name="clock" />
            </TouchableOpacity>
           
            {/* Clock Out Time Selection */}
            <TouchableOpacity 
              style={styles.input} 
              onPress={() => setActivePicker('out')}
            >
              <Text style={styles.inputText}>Out: {formatTime(clockOutTime)}</Text>
              <FontAwesome5 name="clock" />
            </TouchableOpacity>
           
            {/* Task Multi Selection */}
            <View style={styles.input}>
              <Text style={styles.label}>Task(s):</Text>
              
              {/* Loading state for tasks */}
              {tasksLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#3b82f6" />
                  <Text style={styles.loadingText}>Loading tasks...</Text>
                </View>
              ) : tasksError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>Failed to load tasks</Text>
                </View>
              ) : (tasks as Task[]).length === 0 ? (
                <Text style={styles.noTasksText}>No tasks available</Text>
              ) : (
                <MultiSelector<Task>
                  items={tasks}
                  selectedIds={selectedTasks}
                  setSelectedIds={setSelectedTasks}
                  getId={(task: Task) => task.id}
                  getLabel={(task: Task) => task.name}
                />
              )}
            </View>

            {/* Description Input */}
            <TextInput 
              style={[styles.input, styles.textArea]} 
              placeholder="Shift Comments..." 
              value={description} 
              onChangeText={setDescription} 
              multiline 
              numberOfLines={3} 
            />

            {/* Error Display */}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>

          {/* Modal Footer */}
          <View style={styles.footer}>
            <Button 
              title="Cancel" 
              onPress={() => {
                console.log('[ManualEntryModal] Manual entry cancelled by user');
                resetForm();
                onClose();
              }} 
              color="#6b7280" 
              width="45%" 
            />
            <Button 
              title={createManualEntryMutation.isPending ? 'Saving...' : 'Save'} 
              onPress={validateAndSave} 
              color="#3b82f6" 
              width="45%" 
              disabled={createManualEntryMutation.isPending}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
      
      {/* Time Picker Modal */}
      {activePicker !== null && (
        <TimePicker
          visible={activePicker !== null}
          value={activePicker === 'in' ? clockInTime : clockOutTime}
          onChange={(date) => {
            if (activePicker === 'in') setClockInTime(date);
            else setClockOutTime(date);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 16 
  },
  modal: { 
    width: '100%', 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    overflow: 'hidden' 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 12, 
    backgroundColor: '#f3f4f6' 
  },
  title: { 
    fontSize: 16, 
    fontWeight: '600' 
  },
  body: { 
    padding: 16 
  },
  input: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    borderWidth: 1, 
    borderColor: '#d1d5db', 
    borderRadius: 8, 
    padding: 10, 
    marginBottom: 12, 
    backgroundColor: '#f9fafb' 
  },
  inputText: { 
    fontSize: 14 
  },
  textArea: { 
    height: 80, 
    textAlignVertical: 'top' 
  },
  footer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 16, 
    backgroundColor: '#f9fafb' 
  },
  error: { 
    color: '#ef4444', 
    marginBottom: 12 
  },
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
  noTasksText: {
    color: '#6b7280',
    padding: 8,
  },
});

export default ManualEntryModal;