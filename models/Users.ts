export interface User {
    id?: number | string;
    name?: string;
    profilePic?: string;
    email?: string;
    password?: string;
    role: 'admin' | 'employee';
  }
  