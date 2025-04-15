export interface TimeEntry {
  clockIn: string | Date;
  clockOut: string | Date | null;
    taskId: string | [];
    description: string;
    userId: string;
    duration?: number;
    shiftId?: string;
    approved?: boolean;
  id: number;          
    
  isClockedIn: number;  

  hours_worked: number | null;

  createdAt: string;
  updatedAt: string;
  tasks: string;

  }