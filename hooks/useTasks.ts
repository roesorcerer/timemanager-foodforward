import { useState, useEffect, useCallback } from 'react';
import { API_URL } from '../config/env';
import { Task } from '../models/Task';
import TaskService from '../services/taskService';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Check if we're running in Expo Go
const isExpoGo = __DEV__ && Constants.executionEnvironment === 'storeClient';


/**
 * Fetch all tasks.
 */
export const useTaskList = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('[useTaskList] Fetching tasks from:', `${API_URL}/api/tasks`);
      const res = await fetch(`${API_URL}/api/tasks`);
      console.log('[useTaskList] Response status:', res.status);
      if (!res.ok) {
        const errorText = await res.text();
        console.error('[useTaskList] Error response:', errorText);
        throw new Error(`Failed to fetch tasks: ${res.status} ${errorText}`);
      }
      const data = await res.json();
      console.log('[useTaskList] Response data:', data);
      if (!data || !Array.isArray(data.tasks)) {
        console.error('[useTaskList] Invalid response format:', data);
        throw new Error('Invalid response format from server');
      }
      setTasks(data.tasks);
    } catch (err: any) {
      console.error('[useTaskList] Error fetching tasks:', err);
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return { tasks, loading, error, refreshTasks: fetchTasks };
};


/**
 * Main tasks hook that combines all task operations.
 */
export const useTasks = () => {
  const { tasks, loading, error, refreshTasks } = useTaskList();

  return {
    tasks,
    refreshTasks,
  };
};