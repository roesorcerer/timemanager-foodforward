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
import { Picker } from '@react-native-picker/picker';
import { FontAwesome5 } from '@expo/vector-icons';
import Button from '../../components/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import { TimeEntry } from '../../models/TimeEntry';
import { API_URL } from '../../config/env';
import { createManualEntry } from '@/services/employee/timeEntryService';
import { 
  useTaskList, 
  useCreateTask, 
  useUpdateTask, 
  useDeleteTask 
} from '../../hooks/useTasks';
import { useClockShift } from '@/hooks/useClockShift';

interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  taskId: string;
  setTaskId: (taskId: string) => void;
  onSave: (entry: TimeEntry) => void;
  userId: string;
  shiftId: string;
  description: string;
  setDescription: (desc: string) => void;
  availableTasks: string[]; 
}

const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  visible,
  onClose,
  onSave,
  onConfirm,
  userId,
  shiftId,
  taskId,
  setTaskId,
  description,
  setDescription,
  availableTasks
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [clockInTime, setClockInTime] = useState(new Date());
  const [clockOutTime, setClockOutTime] = useState(new Date());
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showClockInPicker, setShowClockInPicker] = useState<boolean>(false);
  const [showClockOutPicker, setShowClockOutPicker] = useState<boolean>(false);

  const { tasks, loading: tasksLoading, error: tasksError } = useTaskList();

  useEffect(() => {
    if (visible) resetForm();
  }, [visible]);

  const resetForm = () => {
    setSelectedDate(new Date());
    const now = new Date();
    setClockInTime(now);
    const defaultOut = new Date(now);
    defaultOut.setHours(now.getHours() + 8);
    setClockOutTime(defaultOut);
    setSelectedTaskId('');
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

  const formatDate = (date: Date) => date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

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

  const validateAndSave = async () => {
    setError('');
    const inDT = combineDateTime(selectedDate, clockInTime);
    const outDT = combineDateTime(selectedDate, clockOutTime);
    if (outDT <= inDT) return setError('Clock-out must be after clock-in.');
    if (!selectedTaskId) return setError('Please select a task.');
    setIsLoading(true);
    try {
      // First create the time entry with clock in
      const createRes = await fetch(`${API_URL}/api/time/createtime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          clockIn: inDT.toISOString(),
          isClockedIn: 0,
          createdAt: inDT.toISOString(),
          updatedAt: inDT.toISOString()
        })
      });

      if (!createRes.ok) {
        const errorData = await createRes.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.error || 'Failed to create time entry');
      }
      
      const { timeEntryId } = await createRes.json();
      if (!timeEntryId) {
        throw new Error('No time entry ID returned from server');
      }

      // Calculate hours worked (duration in hours)
      const duration = calculateDuration();
      const hoursWorked = duration / 3600; // Convert seconds to hours

      // Then update it with clock out and task details
      const updateRes = await fetch(`${API_URL}/api/time/updatetime/${timeEntryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clockOut: outDT.toISOString(),
          duration: duration,
          hours_worked: hoursWorked,
          taskId: selectedTaskId,
          description
        })
      });

      if (!updateRes.ok) {
        const errorData = await updateRes.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.error || 'Failed to update time entry');
      }

      const selectedTask = tasks.find(t => t.id === selectedTaskId);
      onSave({
        id: timeEntryId,
        userId,
        clockIn: inDT.toISOString(),
        clockOut: outDT.toISOString(),
        duration: duration,
        hours_worked: hoursWorked,
        isClockedIn: 0,
        description,
        taskId: selectedTaskId,
        createdAt: inDT.toISOString(),
        updatedAt: new Date().toISOString(),
        approvalStatus: 'pending',
        taskName: selectedTask?.name || '',
      });


    const now = (new Date()).toISOString()

    const payload: TimeEntry = {
      id: -1,
      clockIn: inDT.toISOString(),
      clockOut: outDT.toISOString(),
      isClockedIn: 0,
      taskId: selectedTaskId, 
      description: description.trim(),
      userId: userId, // From props
      approvalStatus: 'pending',
      createdAt: now,
      updatedAt: now
    };

    const res = await submitTimeEntry(payload);

    if (!res) throw new Error('manual time entry failed when calling service layer from frontend');
    const selectedTask = tasks.find(t => t.id === selectedTaskId);
    onSave({
      id: parseInt(shiftId),
      userId,
      clockIn: inDT.toISOString(),
      clockOut: outDT.toISOString(),
      duration: calculateDuration(),
      isClockedIn: 0,
      description,
      taskId: selectedTaskId,
      createdAt: inDT.toISOString(),
      updatedAt: new Date().toISOString(),
      approvalStatus: 'pending',
      taskName: selectedTask?.name || '',
    });
      onClose();
    } catch (e: any) {
      console.error('Error in validateAndSave:', e);
      setError(e.message || 'Failed to update shift.');
    } finally {
      setIsLoading(false);
    }
  };

  const submitTimeEntry = async (entry: TimeEntry) => {
    try {
      const response = await createManualEntry(entry);
      return response;
    } catch (error) {
      console.error('Error submitting time entry:', error);
      throw error;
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

export default ManualEntryModal;
