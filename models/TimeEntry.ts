export interface TimeEntry {
  id: number;           // Or shiftId if you store it differently
  userId: string;
  clockIn: string;      // stored as ISO string in DB
  isClockedIn: number;  // 0 or 1 in SQLite
  clockOut: string | null;
  hours_worked: number | null;
  duration: number;
  createdAt: string;
  updatedAt: string;
  }