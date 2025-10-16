import api from './api';
import { User } from '../models/User';

class UserService {
  async getCurrentUser(): Promise<User> {  
      const response = await api.get<User>('/api/users/me');
      return response;
  }

  async updateUser(userId: string, userData: Partial<User>): Promise<User> {
    const response = await api.put<User>(`/api/users/${userId}`, userData);
    return response;
  }

  async updatePassword(currentPassword: string, newPassword: string): Promise<void> {
      await api.put<void>('/api/users/password', { currentPassword, newPassword });
  }

  async getUsers(): Promise<User[]> {

      const response = await api.get<User[]>('/api/users');
      return response;
  }

  async getUserById(userId: string): Promise<User> {
    const response = await api.get<User>(`/api/users/${userId}`);
    return response;
  }

  async deleteUser(id: string): Promise<void> {
    await api.delete<void>(`/api/users/${id}`);
  }

  

  async createUser(user: Omit<User, 'id'>): Promise<User> {
    const response = await api.post<User>('/api/users', user);
    return response;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    const response = await api.get<User[]>(`/api/users/role/${role}`);
    return response;
  }


  async updateUserName(userId: string, name: string): Promise<User> {
   
      const response = await this.updateUser(userId, { name });
      return response;

  }
}

export default new UserService(); 