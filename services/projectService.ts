import api from './api';
import { Project } from '../models/Project';

class ProjectService {
  async getProjects(): Promise<Project[]> {
    try {
      const response = await api.get('/api/projects');
      return response.data;
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  }

  async getProjectById(id: string): Promise<Project> {
    try {
      const response = await api.get(`/api/projects/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching project:', error);
      throw error;
    }
  }

  async createProject(project: Omit<Project, 'id'>): Promise<Project> {
    try {
      const response = await api.post('/api/projects', project);
      return response.data;
    } catch (error) {
      console.error('Error creating project:', error);
      throw error;
    }
  }

  async updateProject(id: string, project: Partial<Project>): Promise<Project> {
    try {
      const response = await api.put(`/api/projects/${id}`, project);
      return response.data;
    } catch (error) {
      console.error('Error updating project:', error);
      throw error;
    }
  }

  async deleteProject(id: string): Promise<void> {
    try {
      await api.delete(`/api/projects/${id}`);
    } catch (error) {
      console.error('Error deleting project:', error);
      throw error;
    }
  }

  async getProjectsByManager(managerId: string): Promise<Project[]> {
    try {
      const response = await api.get(`/api/projects/manager/${managerId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching projects by manager:', error);
      throw error;
    }
  }
}

export default new ProjectService(); 