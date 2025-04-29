export interface TimeEntry {
  id: number;
  userId: string;
  clockIn: string;
  clockOut?: string;
  taskId?: string;
  description?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  duration?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Shift {
  id: number;
  userId: string;
  userName: string;
  clockIn: string;
  clockOut: string;
  taskId: string | null;
  description: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  hours_worked: number;
  isClockedIn: number;
  duration: number;
  createdAt: string;
  updatedAt: string;
} 