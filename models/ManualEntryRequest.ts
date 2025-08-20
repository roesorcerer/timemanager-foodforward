export interface ManualEntryRequest {
  userId: string;
  clockIn: string;
  clockOut: string;
  selectedTasks: string[];
  description: string;
}