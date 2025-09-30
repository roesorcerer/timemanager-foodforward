import { TimeEntry } from '@/models/TimeEntry';

export interface WeeklyData {
  entries: TimeEntry[];
  totalHours: number;
  weekLabel: string;
  startDate: string;
  endDate: string;
}