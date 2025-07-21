import api from './api';
import { TimeEntry } from '../models/TimeEntry';

class TimeEntryService {
  async getTimeEntries(): Promise<TimeEntry[]> {
    try {
      const response = await api.get('/api/time-entries');
      return response.data;
    } catch (error) {
      console.error('Error fetching time entries:', error);
      throw error;
    }
  }

  async getTimeEntryById(id: string): Promise<TimeEntry> {
    try {
      const response = await api.get(`/api/time-entries/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching time entry:', error);
      throw error;
    }
  }

  async createTimeEntry(timeEntry: Omit<TimeEntry, 'id'>): Promise<TimeEntry> {
    try {
      const response = await api.post('/api/time-entries', timeEntry);
      return response.data;
    } catch (error) {
      console.error('Error creating time entry:', error);
      throw error;
    }
  }

  async updateTimeEntry(id: number, timeEntry: Partial<TimeEntry>): Promise<TimeEntry> {
    try {
      const response = await api.put(`/api/time-entries/${id}`, timeEntry);
      return response.data;
    } catch (error) {
      console.error('Error updating time entry:', error);
      throw error;
    }
  }

  async determineTimeEntry(id: number, status: 'approved' | 'rejected'): Promise<TimeEntry> {
    try {
      const response = await api.post('/api/time/approve-shift', {
        shiftId: id,
        approvalStatus: status,
      });
      return response.data;
    } catch (error) {
      console.error('Error approving time entry:', error);
      throw error;
    }
  }


  async deleteTimeEntry(id: string): Promise<void> {
    try {
      await api.delete(`/api/time-entries/${id}`);
    } catch (error) {
      console.error('Error deleting time entry:', error);
      throw error;
    }
  }

  async getTimeEntriesByUser(userId: string): Promise<TimeEntry[]> {
    try {
      const response = await api.get(`/api/time-entries/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user time entries:', error);
      throw error;
    }
  }

  async getTimeEntriesByProject(projectId: string): Promise<TimeEntry[]> {
    try {
      const response = await api.get(`/api/time-entries/project/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching project time entries:', error);
      throw error;
    }
  }

  async getTimeEntriesByTask(taskId: string): Promise<TimeEntry[]> {
    try {
      const response = await api.get(`/api/time-entries/task/${taskId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task time entries:', error);
      throw error;
    }
  }
}

export default new TimeEntryService(); 