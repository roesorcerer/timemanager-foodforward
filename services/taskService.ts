import api from './api';
import { Task } from '../models/Task';

class TaskService {
  async getTasks(): Promise<Task[]> {
    const response = await api.get<Task[]>('/api/tasks');
    return response;

    
  }

  async getTaskById(id: string): Promise<Task[]> {
    const response = await api.get<Task[]>(`/api/tasks/${id}`);
    return response;

  }

  async createTask(task: Omit<Task, 'id'>): Promise<Task[]> {

      const response = await api.post<Task[]>('/api/tasks', task);
      return response;

  }

  async updateTask(id: string, task: Partial<Task>): Promise<Task[]> {

      const response = await api.put<Task[]>(`/api/tasks/${id}`, task);
      return response;

  }

  async deleteTask(id: string): Promise<void> {

      await api.delete(`/api/tasks/${id}`);

  }
//By project? 
  async getTasksByProject(projectId: string): Promise<Task[]> {

      const response = await api.get<Task[]>(`/api/tasks/project/${projectId}`);
      return response;

  }

  async getTasksByUser(userId: string): Promise<Task[]> {

      const response = await api.get<Task[]>(`/api/tasks/user/${userId}`);
      return response;
  }

}

export default new TaskService(); 