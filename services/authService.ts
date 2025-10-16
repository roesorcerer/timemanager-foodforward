import api from './api';
import { User } from '../models/User';





class AuthService {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    

      const users = await api.get<User[]>('/api/users');
      
  
      
      // Find user by email and password
      const user = users.find(u => 
        u.email.toLowerCase() === email.toLowerCase() && 
        u.password === password
      );
      
      if (!user) {
        throw new Error('Invalid email or password');
      }
      
      console.log('[AuthService] Login successful:', user.email);
      return {
        user: user,
        token: 'production-session-token' // Backend doesn't use JWT tokens yet
      };
   
  }

  async register(userData: Omit<User, 'id'>): Promise<{ user: User; id: string }> {
      const response = await api.post<User>('/api/auth/register', userData);
      return { user: response, id: response.id };
  }

  async logout(): Promise<void> {
  
      await api.post<void>('/api/auth/logout');
   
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