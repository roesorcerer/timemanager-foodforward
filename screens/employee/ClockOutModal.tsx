import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Task } from '../../models/Task';

interface ClockOutModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  taskId: string;
  setTaskId: (taskId: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  availableTasks: Task[];
  loading?: boolean;
}

const ClockOutModal: React.FC<ClockOutModalProps> = ({
  visible,
  onClose,
  onConfirm,
  taskId,
  setTaskId,
  description,
  setDescription,
  availableTasks,
  loading = false
}) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Clock Out</Text>

          <Text style={styles.label}>Select Task</Text>
          <View style={styles.pickerWrapper}>
            {loading ? (
              <ActivityIndicator size="large" color="#3b82f6" />
            ) : (
              <Picker
                selectedValue={taskId}
                onValueChange={(itemValue) => setTaskId(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Select a task" value="" />
                {availableTasks.map((task) => (
                  <Picker.Item key={task.id} label={task.name} value={task.id} />
                ))}
              </Picker>
            )}
          </View>

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter shift details..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.buttonContainer}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>

            <Pressable 
              style={[styles.button, styles.confirmButton]} 
              onPress={onConfirm}
              disabled={loading || !taskId}
            >
              <Text style={styles.buttonText}>Yes, Clock Out</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    alignItems: 'stretch',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: '#1f2937',
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 6,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginBottom: 16,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  input: {
    height: 80,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#d1d5db',
  },
  confirmButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default ClockOutModal;
