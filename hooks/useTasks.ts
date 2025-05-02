import { useState, useEffect, useCallback } from 'react';
import { API_URL } from '../config/env';
import { Task } from '../models/Task';
import TaskService from '../services/taskService';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Check if we're running in Expo Go
const isExpoGo = __DEV__ && Constants.executionEnvironment === 'storeClient';

// Initialize SQLite database only for Expo Go
let db: any = null;
if (isExpoGo) {
  const SQLite = require('expo-sqlite');
  db = SQLite.openDatabaseSync('tasks.db');
}

// Initialize the database table
const initDatabase = () => {
  if (!db) return;
  
  db.runAsync(
    `CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'active',
      createdAt TEXT,
      updatedAt TEXT,
      priority TEXT DEFAULT 'medium'
    );`
  );
};

// Initialize database on first load
if (isExpoGo) {
  initDatabase();
}

// Helper function to ensure valid priority value
const getValidPriority = (priority: Task['priority']): string => {
  return priority === 'low' || priority === 'medium' || priority === 'high' ? priority : 'medium';
};

// Helper function to ensure valid SQLite bind value
const ensureValidBindValue = (value: any): string | number | null => {
  if (value === undefined) return null;
  if (typeof value === 'string' || typeof value === 'number') return value;
  return String(value);
};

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
      if (isExpoGo && db) {
        // Fetch task from SQLite
        const result = await db.getFirstAsync('SELECT * FROM tasks WHERE id = ?;', [taskId]) as Task | null;
        setTask(result);
      } else {
        const res = await fetch(`${API_URL}/tasks/${taskId}`);
        if (res.status === 404) {
          setTask(null);
          setError('Task not found');
          return;
        }
        if (!res.ok) throw new Error(res.statusText);
        const data: Task = await res.json();
        setTask(data);
      }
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
      if (isExpoGo && db) {
        // Create task in SQLite
        const task: Task = {
          ...newTask,
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          priority: 'medium'
        };

        await db.runAsync(
          'INSERT INTO tasks (id, name, description, status, createdAt, updatedAt, priority) VALUES (?, ?, ?, ?, ?, ?, ?);',
          [
            task.id,
            task.name,
            task.description || '',
            task.status,
            task.createdAt,
            task.updatedAt,
            task.priority
          ]
        );
        setLoading(false);
        return task;
      } else {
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
        setLoading(false);
        return data.task as Task;
      }
    } catch (err: any) {
      console.error('[useCreateTask] Error creating task:', err.message);
      setError('Failed to create task.');
      setLoading(false);
      return null;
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
      if (isExpoGo && db) {
        // Update task in SQLite
        const updatedAt = new Date().toISOString();
        await db.runAsync(
          'UPDATE tasks SET name = ?, description = ?, updatedAt = ? WHERE id = ?;',
          [
            updates.name,
            updates.description || '',
            updatedAt,
            taskId
          ]
        );

        // Fetch the updated task
        const result = await db.getFirstAsync('SELECT * FROM tasks WHERE id = ?;', [taskId]) as Task | null;
        setLoading(false);
        return result;
      } else {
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
        setLoading(false);
        return data.task as Task;
      }
    } catch (err: any) {
      console.error('[useUpdateTask] Error updating task:', err.message);
      setError('Failed to update task.');
      setLoading(false);
      return null;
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
      if (isExpoGo && db) {
        await db.runAsync('DELETE FROM tasks WHERE id = ?;', [taskId]);
        setLoading(false);
        return true;
      } else {
        const res = await fetch(`${API_URL}/tasks/${taskId}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || res.statusText);
        }
        setLoading(false);
        return true;
      }
    } catch (err: any) {
      console.error('[useDeleteTask] Error deleting task:', err.message);
      setError('Failed to delete task.');
      setLoading(false);
      return false;
    }
  };

  return { deleteTask, loading, error };
};

/**
 * Main tasks hook that combines all task operations.
 */
export const useTasks = () => {
  const { tasks, loading: loadingList, error: errorList, refreshTasks } = useTaskList();
  const { createTask, loading: loadingCreate, error: errorCreate } = useCreateTask();
  const { updateTask, loading: loadingUpdate, error: errorUpdate } = useUpdateTask();
  const { deleteTask, loading: loadingDelete, error: errorDelete } = useDeleteTask();

  const loading = loadingList || loadingCreate || loadingUpdate || loadingDelete;
  const error = errorList || errorCreate || errorUpdate || errorDelete;

  return {
    tasks,
    createTask,
    updateTask,
    deleteTask,
    refreshTasks,
    loading,
    error,
  };
};