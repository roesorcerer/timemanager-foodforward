export interface TimeEntry {
  id: string;
  userId: string;
  userName?: string;
  clockIn: string;
  clockOut: string | null;
  isClockedIn: number;
  taskId?: string;
  taskName?: string;
  description?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected' | null;
  duration?: number;
  hours_worked?: number;
  createdAt: string;
  updatedAt: string;
}