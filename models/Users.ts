export interface User {
    id: string;
    name: string;
    profilePic?: string;
    email: string;
    password?: string;
    weeklyLimit?: number;
    role: 'admin' | 'user';
    max_hours?: number;
  }
  