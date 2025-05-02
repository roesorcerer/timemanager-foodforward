export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  weeklyLimit?: number;
  max_hours?: number;
  createdAt: string;
  updatedAt: string;
  // Additional fields that might be needed
  password?: string;
  isActive?: boolean;
  lastLogin?: string;
  profilePic?: string;
} 