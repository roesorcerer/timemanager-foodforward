import { useState, useEffect, useCallback } from 'react';
import { API_URL } from '../config/env';
import { Task } from '../models/Task';
import TaskService from '../services/taskService';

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
      const res = await fetch(`${API_URL}/api/tasks`);
      if (!res.ok) throw new Error(res.statusText);
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (err: any) {
      console.error('[useTaskList] Error fetching tasks:', err.message);
      setError('Failed to load tasks.');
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
 * Fetch a single task by id.
 */
export const useTask = (taskId: string) => {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTask = async () => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`);
      if (res.status === 404) {
        setTask(null);
        setError('Task not found');
        return;
      }
      if (!res.ok) throw new Error(res.statusText);
      const data: Task = await res.json();
      setTask(data);
    } catch (err: any) {
      console.error('[useTask] Error fetching task:', err.message);
      setError('Failed to load task.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  return { task, loading, error, refreshTask: fetchTask };
};

/**
 * Create a new task.
 */
export const useCreateTask = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createTask = async (newTask: {
    id: string;
    name: string;
    description?: string;
  }): Promise<Task | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || res.statusText);
      }
      const data = await res.json();
      return data.task as Task;
    } catch (err: any) {
      console.error('[useCreateTask] Error creating task:', err.message);
      setError('Failed to create task.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { createTask, loading, error };
};

/**
 * Update an existing task.
 */
export const useUpdateTask = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const updateTask = async (
    taskId: string,
    updates: { name: string; description?: string }
  ): Promise<Task | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || res.statusText);
      }
      const data = await res.json();
      return data.task as Task;
    } catch (err: any) {
      console.error('[useUpdateTask] Error updating task:', err.message);
      setError('Failed to update task.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { updateTask, loading, error };
};

/**
 * Delete a task.
 */
export const useDeleteTask = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const deleteTask = async (taskId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error(res.statusText);
      return true;
    } catch (err: any) {
      console.error('[useDeleteTask] Error deleting task:', err.message);
      setError('Failed to delete task.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { deleteTask, loading, error };
};

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await TaskService.getTasks();
      setTasks(data);
    } catch (err: any) {
      console.error('[useTasks] Error fetching tasks:', err.message);
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (task: Omit<Task, 'id'>) => {
    try {
      setLoading(true);
      const newTask = await TaskService.createTask(task);
      setTasks(prev => [...prev, newTask]);
      return newTask;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTask = useCallback(async (id: string, task: Partial<Task>) => {
    try {
      setLoading(true);
      const updatedTask = await TaskService.updateTask(id, task);
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      return updatedTask;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    try {
      setLoading(true);
      await TaskService.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    refreshTasks: fetchTasks,
    createTask,
    updateTask,
    deleteTask
  };
};