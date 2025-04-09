// services/TimeEntryService.ts
import { TimeEntry } from '../models/TimeEntry';

// Base API URL - adjust for your environment
const API_URL = 'http://localhost:3000';

// Service to handle all time entry API calls
export class TimeEntryService {
  
  // Clock in a user
  static async clockIn(userId: number): Promise<any> {
    const now = new Date();
    try {
      const response = await fetch(`${API_URL}/time/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          type: 'clock-in',
          timestamp: now.toISOString(),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Clock-in failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('API clock-in error:', error);
      throw error;
    }
  }
  
  // Clock out a user
  static async clockOut(userId: number, duration: number, 
                       taskId?: string, description?: string): Promise<any> {
    const now = new Date();
    try {
      const response = await fetch(`${API_URL}/time/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          type: 'clock-out',
          timestamp: now.toISOString(),
          duration,
          taskId,
          description
        }),
      });
      
      if (!response.ok) {
        throw new Error('Clock-out failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('API clock-out error:', error);
      throw error;
    }
  }
  
  // Submit a manual time entry
  static async submitManualEntry(entry: TimeEntry): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/time/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: entry.userId,
          type: 'manual-entry',
          timestamp: entry.clockIn.toISOString(),
          clockIn: entry.clockIn.toISOString(),
          clockOut: entry.clockOut.toISOString(),
          duration: entry.duration,
          taskId: entry.taskId,
          description: entry.description
        }),
      });
      
      if (!response.ok) {
        throw new Error('Manual entry failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('API manual entry error:', error);
      throw error;
    }
  }
  
  // Get all time entries
  static async getAllEntries(): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/time/entries`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch entries');
      }
      
      return response.json();
    } catch (error) {
      console.error('API get entries error:', error);
      throw error;
    }
  }
  
  // Get time entries for a specific user
  static async getUserEntries(userId: number): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/time/entries/user/${userId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch user entries');
      }
      
      return response.json();
    } catch (error) {
      console.error('API get user entries error:', error);
      throw error;
    }
  }
}

export { TimeEntry };
