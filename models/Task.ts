export interface Task {
    id: string;
    name: string;
    description?: string;
    projectId?: string;
    userId?: string;
    status: 'active' | 'completed' | 'archived';
    createdAt: string;
    updatedAt: string;
    priority?: 'low' | 'medium' | 'high';
    dueDate?: string;
    estimatedHours?: number;
  };
  