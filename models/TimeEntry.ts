export interface TimeEntry {
  id: string | number;           // Primary key (row ID)
  userId: string;                // Firebase UID
  userName?: string;             // Add this for the user's name
  clockIn: string;               // ISO string
  clockOut: string;              // ISO string
  isClockedIn: number;          // 1 = yes, 0 = no
  duration?: number;             // Duration in seconds (optional)
  hours_worked: number | null;   // optional calculated field
  task?: string;                // task label
  taskId?: string;              // Optional, if using task IDs later
  description: string;          // Shift summary
  approvalStatus: 'pending' | 'approved' | 'rejected';  // Made required
  createdAt: string;            // ISO date string
  updatedAt: string;            // ISO date string
}