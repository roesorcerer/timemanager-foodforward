export type TimeEntry = {
    id: string;
    employeeId: string;
    clockIn: string;
    clockOut?: string; // optional, so you could theoretically see who is clocked in
    taskId?: string;
  };
