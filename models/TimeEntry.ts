export interface TimeEntry {
  entryId: string;
  userId: string;
  clockIn: string;
  clockOut: string;
  isClockedIn: number;
  description: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  duration: number;
  hours_worked: number;
  createdAt: string;
  updatedAt: string;

  
}