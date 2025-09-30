// components/TimePicker.tsx
import React from 'react';
import { Modal, Platform, View, TouchableOpacity, Text, StyleSheet, } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

interface TimePickerProps {
    visible: boolean;
    value: Date;
    onChange: (time: Date) => void;
    onClose: () => void;
}

const TimePicker: React.FC<TimePickerProps> = ({
    visible,
    value,
    onChange,
    onClose,
}) => {
    
    const handleTimeChange = (_: unknown, selectedTime?: Date) => {
        if (selectedTime) {
            onChange(selectedTime);
        }
        if (Platform.OS === 'android') {
            onClose();
        }
    };
    

    // Android: inline spinner modal handled by native
    if (Platform.OS === 'android') { return ( <DateTimePicker value={value} mode="time" display="spinner"onChange={handleTimeChange} />); }

    // iOS: custom modal wrapper with spinner and Done button
    return (
        <Modal transparent animationType="slide" visible={visible}>
            <View style={styles.pickerModalContainer}>
                <View style={styles.pickerInnerContainer}>
                    <DateTimePicker value={value} mode="time" display="spinner" onChange={handleTimeChange} style={{ backgroundColor: 'white' }} />
                    <TouchableOpacity onPress={onClose} style={styles.doneButton}>
                        <Text style={styles.doneButtonText}>Done</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
  pickerModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  pickerInnerContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  doneButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 16,
    color: 'blue',
  },
});

export default TimePicker;
