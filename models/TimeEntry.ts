export interface TimeEntry {
  id: string | number | null;           // Primary key (row ID)
  userId: string;                       // Firebase UID

  clockIn: string | Date;               // ISO string or Date object
  clockOut: string | Date | null;      // can be null if still clocked in

  isClockedIn: number;                 // 1 = yes, 0 = no
  duration?: number;                  // Duration in seconds (optional)
  hours_worked: number | null;        // optional calculated field

  task?: string;                      // NEW: task label (was `tasks`)
  taskId?: string;                    // Optional, if using task IDs later
  description: string;                // Shift summary

  approved?: boolean;                 // Optional approval logic

  createdAt: string;                  // ISO date string
  updatedAt: string;                  // ISO date string
}