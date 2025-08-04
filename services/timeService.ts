import 'react-native-get-random-values';
import api from './api';
import { API_URL } from '../config/env';
import { TimeEntry } from '../models/TimeEntry';
import { AxiosError } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { getCurrentWeekRange} from '../utils/weekRange';


  const getWeekRangeString = () => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - start.getDay() + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `Week of ${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} to ${end.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
  };


export class TimeService {

  
  /**
   * Fetches all time entries for a specific user
   */
  async fetchUserEntries(userId: string): Promise<TimeEntry[]> {
    if (!userId) {
      console.warn('No user ID provided to fetchUserEntries');
      throw new Error('No user ID available');
    }

    try {
     console.log(`[TimeService] Fetching entries for user ${userId}`);
    
      const response = await api.get(`/api/time/entries/user/${userId}`);
      const entries = response.data.entries || [];

      console.log(`[TimeService] Found ${entries.length} entries`);
      return entries;
    } catch (error) {
      console.error('[TimeService] Error fetching user entries:', error);
      if (error instanceof AxiosError && error.response) {
        console.error('[TimeService] Response status:', error.response.status);
        console.error('[TimeService] Response data:', error.response.data);
      }
      throw new Error('Failed to fetch user time entries');
    }
  }


  
  /**
   * Fetches pending and approved shifts
   */
  async fetchShifts(): Promise<{ pending: TimeEntry[]; approved: TimeEntry[] }> {
    try {
      console.log('[TimeService] Fetching shifts...');
      const [pendingResponse, approvedResponse] = await Promise.all([
        api.get('/api/time/pending-shifts'),
        api.get('/api/time/recent-processed')
      ]);

      console.log('[TimeService] Pending response:', pendingResponse.data);
      console.log('[TimeService] Approved response:', approvedResponse.data);

      const pendingRaw = Array.isArray(pendingResponse.data.entries) ? pendingResponse.data.entries : [];
      const approvedRaw = Array.isArray(approvedResponse.data.entries) ? approvedResponse.data.entries : [];

      const mapEntry = (entry: Partial<TimeEntry>): TimeEntry => ({
        entryId: entry.entryId || '',
        userId: entry.userId || '',
        clockIn: entry.clockIn || '',
        clockOut: entry.clockOut || null,
        isClockedIn: entry.clockOut ? 0 : 1,
        taskId: entry.taskId || '',
        taskName: entry.taskName || '',
        description: entry.description || '',
        approvalStatus: entry.approvalStatus || 'pending',
        duration: entry.duration || (entry.clockIn && entry.clockOut
          ? Math.floor((new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime()) / 1000)
          : 0),
        hours_worked: entry.hours_worked || 0,
        createdAt: entry.createdAt || new Date().toISOString(),
        updatedAt: entry.updatedAt || new Date().toISOString()
      });

      const mappedPending: TimeEntry[] = pendingRaw.map(mapEntry);
      const mappedApproved: TimeEntry[] = approvedRaw.map((entry: Partial<TimeEntry>) => ({
        ...mapEntry(entry),
        approvalStatus: 'approved' // override status if needed
      }));

    return {
      pending: mappedPending,
      approved: mappedApproved
    };
  } catch (error) {
    console.error('[TimeService] Error fetching shifts:', error);
    if (error instanceof AxiosError && error.response) {
      console.error('[TimeService] Response status:', error.response.status);
      console.error('[TimeService] Response data:', error.response.data);
    }
    return {
      pending: [],
      approved: []
    };
  }
  }


/**
 * Creates a new clock-in entry
 */
  async clockIn(userId: string): Promise<TimeEntry> {
  try {
    const now = new Date().toISOString();
    const entryId = uuidv4();

    const clockInEntry = {
      entryId,
      userId,
      clockIn: now,
      clockOut: null,
      isClockedIn: 1,
      duration: 0,
      hours_worked: 0,
      description: 'Clocked in',
      approvalStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    const response = await api.post('/api/time/clockin', clockInEntry);
    return response.data.entry;
  } catch (error) {
    console.error('Error clocking in:', error);
    throw new Error('Failed to clock in');
  }
  }



  /**
   * Creates a new clock-out entry
   */
  async clockOut(userId: string, taskId?: string, description?: string): Promise<TimeEntry> {
    try {
      const response = await api.post('/api/time/clockout', { userId, taskId, description });
      return response.data;
    } catch (error) {
      console.error('Error clocking out:', error);
      throw new Error('Failed to clock out');
    }
  }

  /**
   * Creates a manual time entry
   */
  async createManualEntry(entry: Partial<TimeEntry> & { selectedTasks?: string[] }): Promise<TimeEntry> {
    try {
      const entryId = uuidv4();
      const newEntry = {...entry, entryId};
      const response = await api.post('/api/time/createtime', newEntry);
      return response.data.entry;
    } catch (error) {
      console.error('Error creating manual entry:', error);
      throw new Error('Failed to create manual time entry');
    }
  }

  /**
   * Updates an existing time entry
   */
  async updateEntry(entryId: string, updates: Partial<TimeEntry>): Promise<TimeEntry> {
    try {
      console.log(`[TimeService] Updating entry ${entryId} with:`, updates);
      
      // Format the update data to match what the backend expects
      const formattedUpdates = {
        clockOut: updates.clockOut,
        duration: updates.duration,
        hours_worked: updates.hours_worked,
        description: updates.description,
        isClockedIn: updates.isClockedIn,
        updatedAt: updates.updatedAt
      };

      const response = await api.put(`/api/time/updatetime/${entryId}`, formattedUpdates);
      console.log('[TimeService] Update response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[TimeService] Error updating entry:', error);
      if (error instanceof AxiosError && error.response) {
        console.error('[TimeService] Response status:', error.response.status);
        console.error('[TimeService] Response data:', error.response.data);
      }
      throw new Error('Failed to update time entry');
    }
  }

  /**
   * Deletes a time entry
   */
  async deleteEntry(entryId: string): Promise<void> {
    try {
      await api.delete(`/api/time/entries/${entryId}`);
    } catch (error) {
      console.error('Error deleting entry:', error);
      throw new Error('Failed to delete time entry');
    }
  }

  /**
   * Approves a time entry
   */
  async approveEntry(entryId: string): Promise<TimeEntry> {
    try {
      const response = await api.post(`/api/time/approve-shift`, {
        shiftId: entryId,
        approvalStatus: 'approved'
      });
      return response.data;
    } catch (error) {
      console.error('Error approving entry:', error);
      throw new Error('Failed to approve time entry');
    }
  }

  /**
   * Rejects a time entry
   */
  async rejectEntry(entryId: string, reason?: string): Promise<TimeEntry> {
    try {
      const response = await api.post(`/api/time/approve-shift`, {
        shiftId: entryId,
        approvalStatus: 'rejected',
        reason
      });
      return response.data;
    } catch (error) {
      console.error('Error rejecting entry:', error);
      throw new Error('Failed to reject time entry');
    }
  }


  async fetchWeeklyShifts(userId: string): Promise<{ entries: TimeEntry[], weekLabel: string }> {
    const { startDate, endDate, label } = getCurrentWeekRange();

    try {
      console.log(`[TimeService] Fetching weekly shifts for ${startDate} to ${endDate}`);

      const response = await api.get('/api/time/weekly-shifts', {
        params: { userId, startDate, endDate },
      });

      const rawEntries = Array.isArray(response.data.entries) ? response.data.entries : [];

      const mapEntry = (entry: Partial<TimeEntry>): TimeEntry => ({
        entryId: entry.entryId || '',
        userId: entry.userId || '',
        clockIn: entry.clockIn || '',
        clockOut: entry.clockOut || null,
        isClockedIn: entry.clockOut ? 0 : 1,
        description: entry.description || '',
        approvalStatus: entry.approvalStatus || 'pending',
        duration: entry.duration || 0,
        hours_worked: entry.hours_worked || 0,
        createdAt: entry.createdAt || new Date().toISOString(),
        updatedAt: entry.updatedAt || new Date().toISOString()
      });

      return { entries: rawEntries.map(mapEntry), weekLabel: label };
    } catch (error) {
      console.error('[TimeService] Error fetching weekly shifts:', error);
      return { entries: [], weekLabel: label };
    } 
  }


  async savePerformedTasks(entryId: string, taskIds: string[]): Promise<void> {
    if (!Array.isArray(taskIds) || taskIds.length === 0) {
      console.warn('[TimeService] Skipping savePerformedTasks due to empty task list.');
      return;
    }
    
    try {
      console.log(`[TimeService] Saving performed tasks for entry ${entryId}:`, taskIds);
      await api.post(`/api/time/${entryId}/tasks`, { taskIds });
    } catch (error) {
      console.error('[TimeService] Failed to save performed tasks:', error);
      throw new Error('Failed to save performed tasks');
    }
  }


  async fetchActiveShift(userId: string): Promise<TimeEntry | null> {
  try {
    if (!userId) {
      console.warn('[TimeService] No user ID provided to fetchActiveShift');
      return null;
    }

    console.log(`[TimeService] Fetching current shift for user ${userId}`);
    const response = await api.get(`/api/time/entries/user/${userId}/active`);
    const entry = response.data.entry;

    if (!entry) return null;

    return {
      entryId: entry.entryId || '',
      userId: entry.userId || '',
      clockIn: entry.clockIn || '',
      clockOut: entry.clockOut || null,
      isClockedIn: 1,
      taskId: entry.taskId || '',
      taskName: entry.taskName || '',
      description: entry.description || '',
      approvalStatus: entry.approvalStatus || 'pending',
      duration: entry.duration || 0,
      hours_worked: entry.hours_worked || 0,
      createdAt: entry.createdAt || new Date().toISOString(),
      updatedAt: entry.updatedAt || new Date().toISOString()
    };
  } catch (error) {
    console.error('[TimeService] Error fetching current shift:', error);
    throw new Error('Failed to fetch current shift');
  }
}





}



// Export a singleton instance
export default new TimeService(); 