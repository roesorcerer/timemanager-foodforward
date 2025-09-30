import api from './api';
import { Task } from '../models/Task';

class TaskService {
  async getTasks(): Promise<Task[]> {
    try {
      const response = await api.get('/api/tasks');
      console.log('[taskService] getTasks response:', response.data);
    
      return response.data.tasks;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  }

  async getTaskById(id: string): Promise<Task> {
    try {
      const response = await api.get(`/api/tasks/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task:', error);
      throw error;
    }
  }

  async createTask(task: Omit<Task, 'id'>): Promise<Task> {
    try {
      const response = await api.post('/api/tasks', task);
      return response.data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async updateTask(id: string, task: Partial<Task>): Promise<Task> {
    try {
      const response = await api.put(`/api/tasks/${id}`, task);
      return response.data;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  async deleteTask(id: string): Promise<void> {
    try {
      await api.delete(`/api/tasks/${id}`);
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }

  async getTasksByProject(projectId: string): Promise<Task[]> {
    try {
      const response = await api.get(`/api/tasks/project/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks by project:', error);
      throw error;
    }
  }

  async getTasksByUser(userId: string): Promise<Task[]> {
    try {
      const response = await api.get(`/api/tasks/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks by user:', error);
      throw error;
    }
  }
}

export default new TaskService(); 