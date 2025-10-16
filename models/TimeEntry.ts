import {Task} from './Task';

export interface TimeEntry {
  entryId: string;
  userId: string;
  clockIn: string;
  clockOut: string;
  isClockedIn: number;
  description: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  duration: number;
  taskIds: Task; // Array of associated task IDs
  hours_worked: number;
  createdAt: string;
  updatedAt: string;

  
}