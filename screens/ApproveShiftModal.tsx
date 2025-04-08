// screens/ApproveShiftModal.tsx
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';


interface ApproveShiftModalProps {
  visible: boolean;
  onClose: () => void;
  employeeName: string;
  shiftDetails: {
    clockOutDate: string;
    clockInTime: string;
    clockOutTime: string;
    tasks: string;
    description: string;
  };


  onAccept: () => void;
}


//Calculation for the amount of hours worked during the specific shift
const calculateShiftHours = (clockIn: string, clockOut: string) => {
  const parseTime = (timeStr: string) => new Date(`01/01/2000 ${timeStr}`);
  const start = parseTime(clockIn);
  const end = parseTime(clockOut);
  return Math.round((end.getTime() - start.getTime()) / 3600000);
};


const ApproveShiftModal: React.FC<ApproveShiftModalProps> = ({ visible, onClose, employeeName, shiftDetails, onAccept }) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Approval</Text>
          <Text style={styles.modalText}>Are you sure you want to approve hours for {employeeName}?</Text>
         
          <View style={styles.card}>
          <View style={styles.employeeContainer}>
          {/* Placeholder for profile picture */}
          <FontAwesome5 name="user-circle" size={26} color="#515151" />
          <Text style={styles.employeeName}>{employeeName}</Text>
          </View>
          <View style={styles.detailRow}>
          <FontAwesome5 name="calendar" size={12} color="#030303" />
          <Text style={styles.detailText}>
          {new Date(shiftDetails.clockOutDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric'
          })}
        </Text>
    </View>
            <View style={styles.detailRow}>
  <FontAwesome5 name="clock" size={12} color="#030303" />
  <Text style={styles.detailText}>
    {shiftDetails.clockInTime} - {shiftDetails.clockOutTime}
    {` (${calculateShiftHours(shiftDetails.clockInTime, shiftDetails.clockOutTime)} hours)`}
  </Text>
</View>
            <View style={styles.detailRow}>
              <FontAwesome5 name="tasks" size={13} color="#030303" />
              <Text style={styles.detailText}>Tasks: {shiftDetails.tasks}</Text>
            </View>
            <View style={styles.detailRow}>
              <FontAwesome5 name="info-circle" size={13} color="#030303" />
              <Text style={styles.detailText}>Description: {shiftDetails.description}</Text>
            </View>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.acceptButton} onPress={() => { onAccept(); onClose();}}>
              <Text style={styles.buttonText}>Accept</Text>
            </TouchableOpacity>
          </View>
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
    color: '#030303',
    fontSize: 18,
    fontFamily: 'Manrope',
    fontWeight: 800,
    lineHeight: 24,
  },
  modalText: {
    color: '#3d3d3d',
    fontSize: 13,
    fontFamily: 'Manrope',
    lineHeight: 18,
  },
  card: {
    marginVertical: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9f4ee',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#f4eef9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 12,
    fontFamily: 'Martel',
    fontWeight: '300',
    color: '#030303',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#d6ccfe',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  acceptButton: {
    backgroundColor: '#cde4b3',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  buttonText: {
    fontSize: 14,
    fontFamily: 'Source Sans Pro',
    fontWeight: '300',
    color: '#000',
  },


  employeeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  employeeName: {
    fontSize: 20,
    color: '#515151',
    fontFamily: 'Fira Sans Extra Condensed',
    marginLeft: 12,
  },
});
export default ApproveShiftModal;