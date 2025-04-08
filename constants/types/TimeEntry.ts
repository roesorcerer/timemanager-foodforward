export type TimeEntry = {
    id?: string;
    employeeId: string;
    clockIn: string;
    isClockedIn?: boolean;
    clockOut?: string; // optional, so you could theoretically see who is clocked in
    taskId?: string;
    hours_worked?: number;
    notes?: string;
  };
