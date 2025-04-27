// screens/TaskManagerScreen.tsx
import {View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Pressable, ActivityIndicator, Platform} from 'react-native';
import React, { useState, useEffect } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import EditTaskModal from '../manager/EditTaskModal';
import AddTaskModal from '../manager/AddTaskModal';
import RemoveTaskModal from '../manager/RemoveTaskModal';
import { useTaskList, useCreateTask, useUpdateTask, useDeleteTask } from '../../hooks/useTasks';
import { Tasks } from '../../models/Tasks';

const TaskManagerScreen = () => {
  // Fetch tasks from database
  const { tasks, loading: tasksLoading, error: tasksError, refreshTasks } = useTaskList();
  const { createTask, loading: creatingTask, error: createError } = useCreateTask();
  const { updateTask, loading: updatingTask, error: updateError } = useUpdateTask();
  const { deleteTask, loading: deletingTask, error: deleteError } = useDeleteTask();

  // Keeps track of which task is currently selected for editing
  const [selectedTask, setSelectedTask] = useState<Tasks | null>(null);

  // Controls EditTaskModal visibility
  const [isEditModalVisible, setEditModalVisible] = useState(false);

  // Controls AddTaskModal visibility
  const [isAddModalVisible, setAddModalVisible] = useState(false);

  // Controls whether the add task modal is shown
  const [isRemoveModalVisible, setRemoveModalVisible] = useState(false);

  // Opens the edit modal with the selected task
  const openEditModal = (task: Tasks) => {
    setSelectedTask(task);
    setEditModalVisible(true);
  };

  // Opens the modal for adding a new task
  const handleAddTask = () => {
    setAddModalVisible(true);
  };

  // Opens the modal for deleting a task
  const handleRemoveTask = () => {
    setRemoveModalVisible(true);
  };

  // Saves a new task to database and updates the UI
  const handleSaveNewTask = async (newTask: { id: string | number; name: string; description?: string }) => {
    if (!newTask.name.trim()) return; // If Task Name is empty, don't save

    const taskToAdd = {
      id: Date.now().toString(), // Generate a unique ID
      name: newTask.name.trim(),
      description: newTask.description?.trim() || '',
    };

    const createdTask = await createTask(taskToAdd);
    if (createdTask) {
      refreshTasks(); // Refresh the task list
      setAddModalVisible(false);
    }
  };

  // Saves changes made to an existing task
  const handleSaveEditedTask = async (updatedTask: Tasks) => {
    const success = await updateTask(updatedTask.id.toString(), {
      name: updatedTask.name,
      description: updatedTask.description || '',
    });

    if (success) {
      refreshTasks(); // Refresh the task list
      setEditModalVisible(false);
    }
  };

  const handleSaveRemovedTask = async (taskId: string | number) => {
    const success = await deleteTask(taskId.toString());
    if (success) {
      refreshTasks(); // Refresh the task list
      setRemoveModalVisible(false);
    }
  };

  if (tasksLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
            size={48} 
            color="#000"
/>
      </View>
    );
  }

  if (tasksError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{tasksError}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Task Manager</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddTask}
          >
            <FontAwesome5 name="plus" size={16} color="#fff" />
            <Text style={styles.addButtonText}>Add Task</Text>
          </TouchableOpacity>
        </View>

        {/* Task List */}
        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Current Tasks</Text>

          {tasks.map((task) => (
            <View key={task.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.taskRow}>
                  <FontAwesome5 name='tasks' size={30} color='#515151' />
                  <Text style={styles.taskName}>{task.name}</Text>
                </View>
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => openEditModal(task)}>
                    <Text style={styles.buttonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleRemoveTask()}>
                    <Text style={styles.buttonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <FontAwesome5 name='clipboard' size={20} color='#030303' />
                  <Text style={styles.detailText}>{task.description}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Show Edit Modal */}
      {selectedTask && (
        <EditTaskModal
          visible={isEditModalVisible}
          onClose={() => setEditModalVisible(false)}
          task={selectedTask}
          onSave={handleSaveEditedTask}
        />
      )}

      {/* Show Add Task Modal */}
      <AddTaskModal
        visible={isAddModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAdd={handleSaveNewTask}
      />

      <RemoveTaskModal
        visible={isRemoveModalVisible}
        tasks={tasks}
        onClose={() => setRemoveModalVisible(false)}
        onConfirm={handleSaveRemovedTask}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#eef3f9', 
    paddingHorizontal: 16, 
    paddingVertical: 24,
    paddingTop: 140,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
  },
  headerContainer: { 
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  header: { 
    fontSize: 24, 
    fontWeight: '600', 
    color: '#1f2937' 
  },
  addButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14
  },
  cardContainer: { 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    padding: 20, 
    marginBottom: 16, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 6, 
    elevation: 2 
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1f2937', 
    marginBottom: 12 
  },
  card: { 
    backgroundColor: '#f9f4ee', 
    borderRadius: 12, 
    borderColor: '#e2e8f0', 
    borderWidth: 1, 
    padding: 16, 
    marginBottom: 12, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowRadius: 4 
  },
  topRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  taskRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  taskName: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#333', 
    marginLeft: 8 
  },
  buttonRow: { 
    flexDirection: 'row' 
  },
  editButton: { 
    backgroundColor: '#cde4b3', 
    borderRadius: 20, 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    marginRight: 8 
  },
  deleteButton: { 
    backgroundColor: '#f4a3a3', 
    borderRadius: 20, 
    paddingHorizontal: 12, 
    paddingVertical: 6 
  },
  buttonText: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#000' 
  },
  detailGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  detailItem: { 
    width: '100%', 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  detailText: { 
    marginLeft: 8, 
    fontSize: 13, 
    color: '#030303' 
  },
});

export default TaskManagerScreen;
