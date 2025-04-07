import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import Button from '../components/Button';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';  // date picker styles

interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (clockIn: Date, clockOut: Date, selectedDate: Date) => void;
   
}

const ManualEntryModal: React.FC<ManualEntryModalProps> = ({ visible, onClose, onSave }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [clockInTime, setClockInTime] = useState<Date | null>(null);
  const [clockOutTime, setClockOutTime] = useState<Date | null>(null);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
  };

  const handleClockInChange = (time: Date) => {
    setClockInTime(time);
  };

  const handleClockOutChange = (time: Date) => {
    setClockOutTime(time);
  };

  const handleSave = () => {
    if (clockInTime && clockOutTime && selectedDate) {
      onSave(clockInTime, clockOutTime, selectedDate);
    } else {
      console.log("missing fields for manual entry");
        // handle empty fields
    }
  };


  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Manual Time Entry</Text>

          {/* Date Picker for selecting Date */}
          <Text>Select Date:</Text>
          <DatePicker
            selected={selectedDate}
            dateFormat="MM/dd/yyyy"
            onChange={(date) => setSelectedDate(date)}
            placeholderText='Click here'
            className="form-control w-100 text-center"
          />
          
        {/* Clock In Time Picker */}  
        <Text>Select Clock In Time:</Text>
        <DatePicker
            selected={clockInTime}
            showTimeSelect
            showTimeSelectOnly
            onChange={(date) => setClockInTime(date)}
            timeIntervals={15}
            dateFormat="h:mm aa"
            placeholderText='Click here'
            className="form-control w-100 text-center"
        />

          {/* Clock Out Time Picker */}
          <Text>Select Clock Out Time:</Text>
          <DatePicker
            selected={clockOutTime}
            showTimeSelect
            showTimeSelectOnly
            onChange={(date) => setClockOutTime(date)}
            timeIntervals={15}
            dateFormat="h:mm aa"
            placeholderText='Click here'
            className="form-control w-100 text-center"
          />
          

          {/* Save and Close Buttons */}
          <Button title="Save" onPress={handleSave} />
          <Button title="Close" onPress={onClose} />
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
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default ManualEntryModal;
