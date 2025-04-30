// app/(tabs)/userReports.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { auth } from '../../config/firebase';
import { useUserInfo } from '@/hooks/useUserInfo';
import { format } from 'date-fns';
import DateInput from '@/components/DateInput';
import { fetchEntries } from '@/services/employee/userReportsService';
import { TimeEntry } from '@/models/TimeEntry';
import EditEntryModal from './UserEditEntryModal';
import { FontAwesome5 } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';


const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function UserReports() {
  const router = useRouter();
  const userId = auth.currentUser?.uid ?? '';
  const { userInfo } = useUserInfo(userId);

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d;
  });
  const [endDate, setEndDate] = useState(new Date());
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<TimeEntry>({
    id: 123,
    isClockedIn: 0,
    approvalStatus: 'pending',
    clockIn: new Date().toISOString(),
    clockOut: new Date().toISOString(),
    description: '',
    userId: '',
    duration: 0,
    taskId: 'bad_task_name',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  const [showStartCalendar, setShowStartCalendar] = useState(false);
  const [showEndCalendar, setShowEndCalendar] = useState(false);

  const formatDate = (date: Date) => format(date, 'PPP'); // e.g., Apr 30, 2025
  const toISOStringDate = (date: Date) => date.toISOString().split('T')[0];

  useFocusEffect(
    useCallback(() => {
      const loadEntries = async () => {
        if (auth.currentUser) {
          const res = await fetchEntries(startDate, endDate, auth.currentUser.uid);
          setEntries(res);
        }
      };
      loadEntries();
    }, [])
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchEntries(startDate, endDate, userId);
        setEntries(result);
      } catch (err) {
        console.log("error loading data", err);
      }
    };
    loadData();
  }, [startDate, endDate, userId]);

  const handleCloseEditModal = () => setIsEditModalVisible(false);
  const handleSaveEditModal = () => setIsEditModalVisible(false);

  const handleEditModalVisible = (item: TimeEntry) => {
    setEntryToEdit(item);
    setIsEditModalVisible(true);
  };

  const renderItem = ({ item }: { item: TimeEntry }) => {
    const clockIn = item.clockIn ? new Date(item.clockIn) : null;
    const clockOut = item.clockOut ? new Date(item.clockOut) : null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderText}>
            {clockOut ? format(clockOut, 'eeee, MMM d') : 'Ongoing Shift'}
          </Text>
          {item.approvalStatus !== 'approved' && (
            <Pressable style={styles.editButton} onPress={() => handleEditModalVisible(item)}>
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.cardText}>
          In: {clockIn ? format(clockIn, 'hh:mm a') : 'N/A'} | Out: {clockOut ? format(clockOut, 'hh:mm a') : 'N/A'}
        </Text>

        {item.duration ? (
          <Text style={styles.cardText}>Duration: {(item.duration / 3600).toFixed(2)} hrs</Text>
        ) : null}

        <Text style={styles.cardText}>Tasks: {item.taskId ?? "no task selected"}</Text>

        {item.description ? (
          <Text style={styles.cardText}>Description: {item.description}</Text>
        ) : null}

        <Text style={styles.cardText}>
          Status:{' '}
          <Text style={
            item.approvalStatus === 'approved' ? styles.approved :
            item.approvalStatus === 'rejected' ? styles.rejected :
            styles.pending
          }>
            {item.approvalStatus}
          </Text>
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Time Reports</Text>

            {/* Start Date */}
            <Text style={styles.label}>Start Date</Text>
      <TouchableOpacity style={styles.input} onPress={() => setShowStartCalendar(prev => !prev)}>
        <Text style={styles.inputText}>{formatDate(startDate)}</Text>
        <FontAwesome5 name="calendar-alt" size={16} color="#374151" />
      </TouchableOpacity>
      {showStartCalendar && (
        <Calendar
          onDayPress={(day) => {
            setStartDate(new Date(day.dateString + 'T00:00:00'));
            setShowStartCalendar(false);
          }}
        
          markedDates={{
            [toISOStringDate(startDate)]: { selected: true, selectedColor: '#3b82f6' },
          }}
        />
      )}

      {/* End Date */}
      <Text style={styles.label}>End Date</Text>
      <TouchableOpacity style={styles.input} onPress={() => setShowEndCalendar(prev => !prev)}>
        <Text style={styles.inputText}>{formatDate(endDate)}</Text>
        <FontAwesome5 name="calendar-alt" size={16} color="#374151" />
      </TouchableOpacity>
      {showEndCalendar && (
        <Calendar
        onDayPress={(day) => {
          setEndDate(new Date(day.dateString + 'T00:00:00'));
          setShowEndCalendar(false);
        }}
        
          markedDates={{
            [toISOStringDate(endDate)]: { selected: true, selectedColor: '#3b82f6' },
          }}
        />
      )}

      <FlatList
        data={entries}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No entries found in selected date range.</Text>
        }
      />

      <EditEntryModal
        visible={isEditModalVisible}
        onClose={handleCloseEditModal}
        onSave={handleSaveEditModal}
        entry={entryToEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f9',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  label: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 4,
    fontWeight: '500',
  },
  input: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
    marginBottom: 16,
  },
  inputText: {
    fontSize: 14,
    color: '#111827',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    color: '#1f2937',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardHeaderText: {
    fontWeight: '600',
    fontSize: 16,
    color: '#1f2937',
  },
  cardText: {
    fontSize: 14,
    color: '#374151',
    marginTop: 4,
  },
  editButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  approved: {
    color: '#16a34a',
    fontWeight: '600',
  },
  rejected: {
    color: '#dc2626',
    fontWeight: '600',
  },
  pending: {
    color: '#6b7280',
    fontWeight: '600',
  },
  emptyText: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
  },
});
