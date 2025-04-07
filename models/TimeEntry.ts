export interface TimeEntry {
    clockIn: Date;
    clockOut: Date;
    taskId: string;
    description: string;
    userId: number;
    duration?: number;
  }