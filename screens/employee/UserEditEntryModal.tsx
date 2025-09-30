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
import timeService from '@/services/timeService';
import { useTaskList } from '@/hooks/useTasks';
import { Picker } from '@react-native-picker/picker';

interface EditEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  entry: TimeEntry
}

const EditEntryModal: React.FC<EditEntryModalProps> = ({ 
  visible, 
  onClose, 
  onSave,
  entry
}) => {
  // Form state
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(entry.clockIn));
  const [clockInTime, setClockInTime] = useState<Date>(new Date(entry.clockIn));
  const [clockOutTime, setClockOutTime] = useState<Date>(entry.clockOut ? new Date(entry.clockOut) : new Date());
  const [selectedTaskId, setSelectedTaskId] = useState<string>(entry.taskId || '');
  const [description, setDescription] = useState<string>(entry.description || '');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // UI state for date & time pickers
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showClockInPicker, setShowClockInPicker] = useState<boolean>(false);
  const [showClockOutPicker, setShowClockOutPicker] = useState<boolean>(false);

  const { tasks, loading: tasksLoading, error: tasksError } = useTaskList();
  
  // Reset form when modal is opened
  useEffect(() => {
    if (visible) {
      setSelectedDate(new Date(entry.clockIn));
      setClockInTime(new Date(entry.clockIn));
      setClockOutTime(entry.clockOut ? new Date(entry.clockOut) : new Date());
      setSelectedTaskId(entry.taskId || '');
      setDescription(entry.description || '');
    }
  }, [visible, entry]);

  // Create time + date combinations
  const combineDateTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes());
    return combined;
  };

  // Format date for display
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString([], { 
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
    return Math.max(0, Math.floor((fullClockOut.getTime() - fullClockIn.getTime()) / 1000));
  };

  // Format duration for display
  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Validate form and save entry
  const validateAndSave = async () => {
    setError('');
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);
    
    // Validate required fields
    if (outDT <= inDT) return setError('Clock-out must be after clock-in.');
    if (!selectedTaskId) return setError('Please select a task.');
    if (!description) return setError('Please enter a description.');
    
    setIsLoading(true);
    try {
      // Calculate duration first
      const duration = calculateDuration();
      const hoursWorked = Number((duration / 3600).toFixed(2)); // Convert seconds to hours, rounded to 2 decimal places

      // Create the complete time entry in one go
      const updatedEntry = {
        ...entry,
        clockIn: inDT.toISOString(),
        clockOut: outDT.toISOString(),
        isClockedIn: 0,
        duration: duration,
        hours_worked: hoursWorked,
        taskId: selectedTaskId,
        description: description,
        approvalStatus: 'pending' as const,
        updatedAt: new Date().toISOString()
      };

      console.log('Updating time entry:', updatedEntry);

      const savedEntry = await timeService.updateEntry(entry.entryId, updatedEntry);
      console.log('Updated entry:', savedEntry);

      // Call onSave to refresh the parent component
      onSave();
      
      // Close the modal
      onClose();
      
    } catch (e: any) {
      console.error('Error in validateAndSave:', e);
      setError(e.message || 'Failed to update time entry');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Edit Time Entry</Text>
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
              {tasksLoading ? <ActivityIndicator size={48}/> : tasksError ? <Text style={styles.error}>{tasksError}</Text> : (
                <Picker selectedValue={selectedTaskId} onValueChange={setSelectedTaskId} style={styles.picker}>
                  <Picker.Item label="Select Task…" value="" />
                  {tasks.map(t => <Picker.Item key={t.id} label={t.name} value={t.id} />)}
                </Picker>
              )}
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