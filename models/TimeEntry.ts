export interface TimeEntry {
  id: number;          
  userId: string;
  clockIn: string;      
  isClockedIn: number;  
  clockOut: string | null;
  hours_worked: number | null;
  duration: number;
  createdAt: string;
  updatedAt: string;
  tasks: string;
  description: string;
  }