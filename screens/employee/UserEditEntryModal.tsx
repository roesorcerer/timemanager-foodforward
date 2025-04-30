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
import Button from '@/components/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import { FontAwesome5 } from '@expo/vector-icons';
import { TimeEntry } from '@/models/TimeEntry';
import axios from 'axios';
import { updateEntry } from '@/services/employee/timeEntryService';
import { Task } from '@/models/Task';
import { getTasks } from '@/services/employee/timeEntryService';
import { Picker } from '@react-native-picker/picker';



interface EditEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (entry: TimeEntry) => void;
  entry: TimeEntry
}

const EditEntryModal: React.FC<EditEntryModalProps> = ({ 
  visible, 
  onClose, 
  onSave,
  entry
}) => {
  // Form state
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [clockInTime, setClockInTime] = useState<Date>(new Date());
  const [clockOutTime, setClockOutTime] = useState<Date>(new Date());
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  

  // UI state for date & time pickers
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showClockInPicker, setShowClockInPicker] = useState<boolean>(false);
  const [showClockOutPicker, setShowClockOutPicker] = useState<boolean>(false);
  const [showTaskDropdown, setShowTaskDropdown] = useState<boolean>(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  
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
  const resetForm = () => {
    const now = new Date();
    // Set clock out 8 hours after clock in by default
    const defaultClockOut = new Date(now);
    defaultClockOut.setHours(now.getHours() + 8);

    console.log(`entry taskid ${entry.taskId}`)
    
    setSelectedDate(entry.clockIn ? new Date(entry.clockIn) : new Date());
    setClockInTime(entry.clockIn ? new Date(entry.clockIn) : new Date());
    setClockOutTime(entry.clockOut ? new Date(entry.clockOut) : new Date());
    setDescription(entry.description ?? '');
    setError('');
    setShowCalendar(false);
    setShowClockInPicker(false);
    setShowClockOutPicker(false);
    setShowTaskDropdown(false);
    setSelectedTask({id: -1, name: `${entry.taskId}`});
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

      const now = (new Date()).toISOString();

      const timeEntry: TimeEntry = {
        id: entry.id,
        clockIn: fullClockIn.toISOString(),
        clockOut: fullClockOut.toISOString(),
        isClockedIn: 0,
        taskId: selectedTask ? selectedTask.name : entry.taskId, 
        description: description.trim(),
        userId: entry.userId, // From props
        duration: durationSeconds,
        approvalStatus: 'pending',
        createdAt: now,
        updatedAt: now
      };

      // Show loading indicator
      setIsLoading(true);

      // Send to backend
      await updateEntry(timeEntry);
      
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


  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Clock Out & Task</Text>
            <TouchableOpacity onPress={onClose}><FontAwesome5 name="times" size={20} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            {/* Date */}
            <TouchableOpacity style={styles.input} onPress={() => setShowCalendar(!showCalendar)}>
              <Text style={styles.inputText}>{formatDate(selectedDate)}</Text>
              <FontAwesome5 name="calendar-alt" />
            </TouchableOpacity>
            {showCalendar && (
              <Calendar onDayPress={(d: { timestamp: string | number | Date; }) => { setSelectedDate(new Date(d.timestamp)); setShowCalendar(false); }} markedDates={{ [selectedDate.toISOString().split('T')[0]]: { selected: true } }} />
            )}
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
           
                <Picker selectedValue={selectedTask} onValueChange={setSelectedTask} style={styles.picker}>
                  <Picker.Item label="Select Task…" value="" />
                  {tasks.map(t => <Picker.Item key={t.id} label={t.name} value={t.id} />)}
                </Picker>
            
            </View>
            {/* Description */}
            <TextInput style={[styles.input, styles.textArea]} placeholder="Description…" value={description} onChangeText={setDescription} multiline numberOfLines={3} />
            {/* Error */}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>
          <View style={styles.footer}>
            <Button title="Cancel" onPress={onClose} color="#6b7280" width="45%" />
            <Button title={isLoading ? 'Saving…' : 'Save'} onPress={validateAndSave} color="#3b82f6" width="45%" />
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
});

export default EditEntryModal;