// Time entry service - handles all time-related API calls
import  apiService  from './api';
import { TimeEntry } from '@/models/TimeEntry';
import { User } from '@/models/User';
import { Task } from '@/models/Task';
import { WeeklyData } from '@/models/WeeklyData';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { ManualEntryRequest } from '@/models/ManualEntryRequest';

export class TimeEntryService {
  
  // Check if apiService is available and properly initialized
  private ensureApiService(): void {
    if (!apiService) {  
      throw new Error('API service not available');
    }    
    if (typeof apiService.get !== 'function') {    
      throw new Error('API service not properly initialized');
    }
  }
  
  // Fetch all time entries for a specific user
  // Used by: useTimeEntries hook to populate entries screen and weekly data calculations
  async fetchUserTimeEntries(userId: string): Promise<TimeEntry[]> {
    if (!userId) {   
      throw new Error('User ID is required');
    }
    
    this.ensureApiService();
      
    const response = await apiService.get<{ entries: TimeEntry[] }>(`/api/time/entries/user/${userId}`);
      
      // Handle different response formats from backend
      if (response && Array.isArray(response.entries)) {

        return response.entries;
      } else if (Array.isArray(response)) {
        // Handle case where backend returns array directly
        return response as TimeEntry[];
            } else {

        return [];
      }

    
  }

  // Fetch currently active shift for a user (isClockedIn = 1, clockOut = null)
  // Used by: useActiveShift hook to determine timer state and clock button behavior
  async fetchActiveShift(userId: string): Promise<TimeEntry | null> {
    if (!userId) {
      return null;
    }

      
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();
      
      const response = await apiService.get<{ entry: TimeEntry | null }>(`/api/time/entries/user/${userId}/active`);
      
      if (response && response.entry) {
        return response.entry;
      } else {
        return null;
      }
      // Return null instead of throwing to prevent UI breakdown
      return response.entry || null;    
  }

  // Fetch user profile information (including max_hours)
  // Used by: useUser hook to get user data for weekly progress calculations
  async fetchUser(userId: string): Promise<User> {
    if (!userId) {
      throw new Error('User ID is required');
    }   
 
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();
      
      const response = await apiService.get<User>(`/api/users/${userId}`);
      console.log(`[TimeEntryService] User profile retrieved for ${userId}`);
      return response;
   
    
  }

  // Fetch all available tasks for selection in clock out and manual entry modals
  // Used by: useTasks hook in ClockOutModal and ManualEntryModal
  async fetchTasks(): Promise<Task[]> {

      
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();
      

      const response = await apiService.get<Task[] | { tasks: Task[] }>('/api/tasks/');
      
      // Handle different response formats from backend
      if (Array.isArray(response)) {
        return response;
      } else if (response && Array.isArray(response.tasks)) {
        return response.tasks;
      } else {

        return [];
      }

      // Return empty array instead of throwing to prevent UI breakdown
      return [];
    
  }

  // Create a new clock-in entry when user starts their shift
  // Used by: Clock In button in UserHomeScreen by useClockIn mutation
  async clockIn(userId: string): Promise<TimeEntry> {
    if (!userId) {
      throw new Error('User ID is required');
    }

    console.log(`[TimeEntryService] Creating clock-in entry for user: ${userId}`);
    
    const now = new Date().toISOString();
    const entryId = uuidv4();
    
    // Simplified clock-in data - only essential fields
    const clockInData = {
      entryId,
      userId,
      clockIn: now,
      isClockedIn: 1,
      description: 'Clocked in',
      createdAt: now,
      updatedAt: now,
    };

    try {
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();
      
      console.log(`[TimeEntryService] Sending clock-in request for entry: ${entryId}`);
      const response = await apiService.post<{ entry: TimeEntry }>('/api/time/clockin', clockInData);
      
      console.log(`[TimeEntryService] Clock-in successful for entry: ${entryId}`);
      return response.entry;
    } catch (error) {
      console.error(`[TimeEntryService] Clock-in failed for user ${userId}:`, error);
      throw new Error(`Failed to clock in: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Update existing entry for clock out with tasks and description
  // Used by: Clock Out functionality in ClockOutModal via useClockOut mutation
  async clockOut(entryId: string, taskIds: string[], description: string): Promise<TimeEntry> {
    if (!entryId) {

      throw new Error('Entry ID is required');
    }
    if (!taskIds || taskIds.length === 0) {
      throw new Error('At least one task is required');
    }
    
    const now = new Date().toISOString();
    

      
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();
      
      //Fetch the current entry to calculate duration
      const currentEntryResponse = await apiService.get<{ timeEntry: TimeEntry }>(`/api/time/get_one_time?entryId=${entryId}`);
      
      if (!currentEntryResponse || !currentEntryResponse.timeEntry) {
        throw new Error('Could not fetch current entry for clock out');
      }
      
      const currentEntry = currentEntryResponse.timeEntry;
      
      // Calculate duration
      const clockInTime = new Date(currentEntry.clockIn).getTime();
      const clockOutTime = new Date(now).getTime();
      const duration = Math.floor((clockOutTime - clockInTime) / 1000); // Duration in seconds
      const hours_worked = duration / 3600; // Convert to hours
      
      
      // Update the time entry with clock out information
      const updateData = {

        clockOut: now,
        duration,
        hours_worked,
        isClockedIn: 0,
        description: description.trim(),
        updatedAt: now,
      };

      const updatedEntry = await apiService.put<TimeEntry>(`/api/time/updatetime/${entryId}`, updateData);
      
      // Save the performed tasks separately
      await this.savePerformedTasks(entryId, taskIds);
      

      return updatedEntry;

  }

  // Save performed tasks for a time entry
  // Used by: clockOut method and createManualEntry method
  async savePerformedTasks(entryId: string, taskIds: string[]): Promise<void> {
    if (!taskIds || taskIds.length === 0) {
      return;
    }   
  
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();      
      await apiService.post(`/api/time/${entryId}/tasks`, { taskIds });
     
  }

  // Create a manual time entry
  // Used by: ManualEntryModal save functionality by useCreateManualEntry mutation
  async createManualEntry(data: ManualEntryRequest): Promise<TimeEntry> {
    const entryId = uuidv4();
    const now = new Date().toISOString();
    
    // Calculate duration from provided clockIn and clockOut times
    const clockInTime = new Date(data.clockIn).getTime();
    const clockOutTime = new Date(data.clockOut).getTime();
    const duration = Math.floor((clockOutTime - clockInTime) / 1000);
    const hours_worked = duration / 3600;

    const entryData = {
      entryId,
      userId: data.userId,
      clockIn: data.clockIn,
      clockOut: data.clockOut,
      isClockedIn: 0, // Manual entries are always completed
      duration,
      hours_worked,
      description: data.description || 'Manual entry',
      selectedTasks: data.selectedTasks,
      approvalStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    
      // Ensure apiService is properly initialized before making requests
      this.ensureApiService();
      
    const response = await apiService.post<{ entry: TimeEntry }>('/api/time/createtime', entryData);
    return response.entry;
}

  // Calculate weekly data
  // Used by: useWeeklyData hook to generate UserHomeScreen progress information
  calculateWeeklyData(entries: TimeEntry[], maxHours: number): WeeklyData {
 
    const now = new Date();
    
    // Calculate start of current week (Monday)
    const startOfWeek = new Date(now);
    const dayOfWeek = startOfWeek.getDay();
    const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Sunday = 0
    startOfWeek.setDate(now.getDate() - daysFromMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    
    // Calculate end of current week (Sunday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

 
    // Filter entries for current week that are completed and not rejected
    const weeklyEntries = entries.filter(entry => {
      // Skip rejected entries
      if (entry.approvalStatus === 'rejected') {
        return false;
      }
      
      // Skip active shifts (no clock out time)
      if (!entry.clockOut) {
        return false;
      }
      
      const entryDate = new Date(entry.clockOut);
      const isInWeek = entryDate >= startOfWeek && entryDate <= endOfWeek;
      
      return isInWeek;
    });

    // Calculate total hours worked this week
    const totalHours = weeklyEntries.reduce((sum, entry) => {
      const hours = entry.hours_worked || 0;
      return sum + hours;
    }, 0);

    const weekLabel = `Week of ${startOfWeek.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric' 
    })} to ${endOfWeek.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric' 
    })}`;

 
    return {
      entries: weeklyEntries,
      totalHours: Number(totalHours.toFixed(2)), // Round to 2 decimal places
      weekLabel,
      startDate: startOfWeek.toISOString(),
      endDate: endOfWeek.toISOString(),
    };
  }
// Fetch performed tasks for a specific time entry
// Used by: usePerformedTasks hook to get tasks associated with a time entry
async fetchPerformedTasks(entryId: string): Promise<Task[]> {
  if (!entryId) {
    throw new Error('Entry ID is required');
  }
 // Ensure apiService is properly initialized before making requests
    this.ensureApiService();
    
    const response = await apiService.get<{ tasks: Task[] }>(`/api/time/${entryId}/performed-tasks`);
    
    // Handle different response formats from backend
    if (response && Array.isArray(response.tasks)) {
      return response.tasks;
    } else if (Array.isArray(response)) {
      return response as Task[];
    } else {
      return [];

  }
}

// Fetch performed tasks for multiple time entries at once
// Used by: useMultiplePerformedTasks hook to efficiently load tasks for multiple entries
async fetchMultiplePerformedTasks(entryIds: string[]): Promise<Record<string, Task[]>> {
  if (!entryIds || entryIds.length === 0) {
  
    return {};
  }

    // Ensure apiService is properly initialized before making requests
    this.ensureApiService();
    
    const response = await apiService.post<{ entryTasks: Record<string, Task[]> }>('/api/time/performed-tasks/bulk', {
      entryIds
    });
    
    if (response && response.entryTasks) {
      return response.entryTasks;
    } else {
      return {};
    }
}


// Edit an existing time entry
// Used by: EditEntryModal to update pending time entries with new data and tasks
async editEntry(entryId: string, data: {
  clockIn: string;
  clockOut: string;
  selectedTasks: string[];
  description: string;
}): Promise<TimeEntry> {
  if (!entryId) {
    throw new Error('Entry ID is required');
  }

  if (!data.clockIn || !data.clockOut) {
    throw new Error('Clock in and clock out times are required');
  }

  if (!data.selectedTasks || data.selectedTasks.length === 0) {
    throw new Error('At least one task is required');
  }

 
    // Ensure apiService is properly initialized before making requests
    this.ensureApiService();

    const editData = {
      clockIn: data.clockIn,
      clockOut: data.clockOut,
      description: data.description.trim(),
      selectedTasks: data.selectedTasks,
    };


    const response = await apiService.put<{ entry: TimeEntry }>(`/api/time/edit/${entryId}`, editData);
    
    if (response && response.entry) {
      return response.entry;
    } else {
      throw new Error('Unexpected response format from edit endpoint');
    }
 
}

}



export const timeEntryService = new TimeEntryService();
