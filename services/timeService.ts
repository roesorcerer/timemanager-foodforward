import { API_URL } from '../config/env';
import { TimeEntry, Shift } from '../types/time';

export class TimeService {
  static async fetchUserEntries(userId: string): Promise<TimeEntry[]> {
    try {
      const response = await fetch(`${API_URL}/api/time/entries/user/${userId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch entries: ${response.status}`);
      }
      const data = await response.json();
      return (data.entries || []).filter((entry: TimeEntry) => 
        entry.clockIn && entry.approvalStatus && entry.duration !== undefined
      );
    } catch (error) {
      console.error('Error fetching entries:', error);
      return [];
    }
  }

  static async fetchShifts(): Promise<{ pending: Shift[]; approved: Shift[] }> {
    try {
      const [pendingResponse, approvedResponse] = await Promise.all([
        fetch(`${API_URL}/api/time/pending-shifts`),
        fetch(`${API_URL}/api/time/recent-processed`)
      ]);

      if (!pendingResponse.ok || !approvedResponse.ok) {
        throw new Error('Failed to fetch shifts');
      }

      const [pendingData, approvedData] = await Promise.all([
        pendingResponse.json(),
        approvedResponse.json()
      ]);

      return {
        pending: pendingData.shifts || [],
        approved: approvedData.shifts || []
      };
    } catch (error) {
      console.error('Error fetching shifts:', error);
      return { pending: [], approved: [] };
    }
  }

  static async clockIn(userId: string): Promise<TimeEntry | null> {
    try {
      const response = await fetch(`${API_URL}/api/time/clock-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (!response.ok) {
        throw new Error('Failed to clock in');
      }

      return await response.json();
    } catch (error) {
      console.error('Error clocking in:', error);
      return null;
    }
  }

  static async clockOut(userId: string, taskId?: string, description?: string): Promise<TimeEntry | null> {
    try {
      const response = await fetch(`${API_URL}/api/time/clock-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, taskId, description })
      });

      if (!response.ok) {
        throw new Error('Failed to clock out');
      }

      return await response.json();
    } catch (error) {
      console.error('Error clocking out:', error);
      return null;
    }
  }
} 