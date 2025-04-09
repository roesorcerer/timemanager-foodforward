export interface TimeEntry {
    clockIn: Date;
    clockOut: Date;
    taskId: string;
    description: string;
    userId: string;
    duration?: number;
    shiftId?: string;
    type?: 'clock-in' | 'manual-entry';
  }