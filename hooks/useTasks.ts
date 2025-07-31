import { useState, useEffect } from 'react';
import { Task } from '../models/Task';
import taskService from '../services/taskService';

/**
 * Retrieve all tasks
 */
export const useTaskList = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('[useTaskList] Error fetching tasks:', err);
      setError(err.message || 'Failed to load tasks.');
      setTasks([]); // fallback in case of an error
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
    loading,
    error,
    refreshTasks,
  };
};
