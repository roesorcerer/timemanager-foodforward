import api from './api';
import { Project } from '../models/Project';

class ProjectService {
  async getProjects(): Promise<Project[]> {

      const response = await api.get<Project[]>('/api/projects');
      return response;

  }

  async getProjectById(id: string): Promise<Project> {

      const response = await api.get<Project>(`/api/projects/${id}`);
      return response;
  }

  

  async createProject(project: Omit<Project, 'id'>): Promise<Project> {
      const response = await api.post<Project>('/api/projects', project);
      return response;
  }

  async updateProject(id: string, project: Partial<Project>): Promise<Project> {
      const response = await api.put<Project>(`/api/projects/${id}`, project);
      return response;

  }

  async deleteProject(id: string): Promise<void> {

      await api.delete(`/api/projects/${id}`);

  }

  async getProjectsByManager(managerId: string): Promise<Project[]> {
      const response = await api.get<Project[]>(`/api/projects/manager/${managerId}`);
      return response;
  }
  }

export default new ProjectService();