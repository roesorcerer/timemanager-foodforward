import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../models/User';





class AuthService {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const result = await api.post<{ allowed: boolean; role: string; user: User; token: string }>(
      '/api/users/verify',
      { email, password }
    );
    await AsyncStorage.setItem('auth_token', result.token);
    return { user: result.user, token: result.token };
  }

  async register(userData: Omit<User, 'id'>): Promise<{ user: User; id: string }> {
      const response = await api.post<User>('/api/auth/register', userData);
      return { user: response, id: response.id };
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem('auth_token');
  }

  async forgotPassword(email: string): Promise<void> {
   await api.post<void>('/api/auth/forgot-password', { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await api.post<void>('/api/auth/reset-password', { token, newPassword });
  }

  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>('/api/auth/me');
    return response;
  }
}

export default new AuthService(); 