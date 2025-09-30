export interface Project {
  id: string;
  name: string;
  description?: string;
  managerId: string;
  status: 'active' | 'completed' | 'archived';
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
} 