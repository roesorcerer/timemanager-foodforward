// React Query hooks for time entry management
// These hooks provide caching, loading states, and error handling automatically
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timeEntryService } from '@/services/timeEntryService';
import { userStorageService } from '@/services/userStorageService';
import taskService from '@/services/taskService';
import { useMemo } from 'react';

// Query keys for React Query cache management
// These keys are used by React Query to identify and cache different data sets
export const queryKeys = {
  user: (userId: string) => ['user', userId],
  timeEntries: (userId: string) => ['timeEntries', userId],
  activeShift: (userId: string) => ['activeShift', userId],
  weeklyData: (userId: string) => ['weeklyData', userId],
  tasks: () => ['tasks'],
  authenticatedUser: () => ['authenticatedUser'],
} as const;

// Hook to fetch currently authenticated user from AsyncStorage
export const useAuthenticatedUser = () => {
  return useQuery({
    queryKey: queryKeys.authenticatedUser(),
    queryFn: () => userStorageService.getStoredUser(),
  });
};

// Hook to fetch user profile data including max_hours
// Used by: Progress bar calculations (UserHomeScreen)
export const useUser = (userId: string | null) => {
  return useQuery({
    queryKey: queryKeys.user(userId || ''),
    queryFn: () => timeEntryService.fetchUser(userId!),
    enabled: !!userId, // Only run query if userId exists
    staleTime: 15 * 60 * 1000, // User data doesn't change often
    gcTime: 30 * 60 * 1000,
  });
};

// Hook to fetch all time entries for a user
// Used by: Weekly progress calculations (UserHomeScreen), Active shift determination
export const useTimeEntries = (userId: string | null) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: queryKeys.timeEntries(userId || ''),
    queryFn: () => timeEntryService.fetchUserTimeEntries(userId!),
    enabled: !!userId,
  });
};

// Hook to fetch currently active shift (if any)
// Used by: Timer and Clock button state (UserHomeScreen)
export const useActiveShift = (userId: string | null) => {
  const { data: timeEntries = [], isLoading: entriesLoading } = useTimeEntries(userId);
  
  // Find active shift using useMemo for performance optimization
  // This ensures recalculation only when timeEntries change
  const activeShift = useMemo(() => {
    if (!timeEntries || timeEntries.length === 0) {
      return null;
    }
    
    // Find entry where isClockedIn === 1 AND clockOut is null (active shift)
    // Sort by createdAt DESC to get the most recent active shift
    const activeEntry = timeEntries
      .filter(entry => entry.isClockedIn === 1 && !entry.clockOut)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    
    return activeEntry || null;
  }, [timeEntries]);
  
  // Return the same structure as before to maintain compatibility
  return {
    data: activeShift,
    isLoading: entriesLoading,
  };
};

// Hook to fetch available tasks for selection
// Used by: ClockOutModal and ManualEntryModal
export const useTasks = () => {
  return useQuery({
    queryKey: queryKeys.tasks(),
    queryFn: () => taskService.getTasks(),
    staleTime: 15 * 60 * 1000, // Tasks don't change often
    gcTime: 30 * 60 * 1000,
  });
};

// Hook to calculate weekly data from time entries
// Used by: UserHomeScreen progress bar
export const useWeeklyData = (userId: string | null) => {
  const { data: user, isLoading: userLoading } = useUser(userId);
  const { data: timeEntries = [], isLoading: entriesLoading } = useTimeEntries(userId);
  
  // Calculate weekly data using useMemo for performance optimization
  // This ensures recalculation only when dependencies change
  const weeklyData = useMemo(() => {
    if (!user || !timeEntries) {
      return null;
    }
    return timeEntryService.calculateWeeklyData(timeEntries, user?.max_hours || 10);
  }, [timeEntries, user]);
  
  // Return the same structure as before to maintain compatibility
  return {
    data: weeklyData,
    isLoading: userLoading || entriesLoading,
  };
};

// Mutation hook for clocking in
// Used by: Clock In Button (UserHomeScreen)
export const useClockIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => timeEntryService.clockIn(userId),
    onSuccess: (data, userId) => {
      console.log('[useClockIn] Clock in successful for entry:', data.entryId);
      
      // Invalidate related queries to trigger fresh data fetch and update UI
      // This ensures all components get the latest state after clock-in
      queryClient.invalidateQueries({ queryKey: queryKeys.timeEntries(userId) });
      
      // Force refresh of active shift to update timer and button state
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const key = query.queryKey;
          return Array.isArray(key) && key.includes('activeShift') && key.includes(userId);
        }
      });
    },
    onError: (error, userId) => {
      console.error('[useClockIn] Clock in failed for user:', userId, error);
    },
  });
};

// Mutation hook for clocking out
// Used by: ClockOutModal
export const useClockOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, taskIds, description }: { entryId: string; taskIds: string[]; description: string }) =>
      timeEntryService.clockOut(entryId, taskIds, description),
    onSuccess: (data, { entryId }) => {
      console.log('[useClockOut] Clock out successful:', entryId);
      
      // Get userId from the returned data to invalidate correct queries
      const userId = data.userId;
      
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: queryKeys.timeEntries(userId) });

    },
    onError: (error) => {
      console.error('[useClockOut] Clock out failed:', error);
    },
  });
};

// Mutation hook for creating manual entries
// Used by: ManualEntryModal
export const useCreateManualEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      userId: string;
      clockIn: string;
      clockOut: string;
      selectedTasks: string[];
      description: string;
    }) => timeEntryService.createManualEntry(data),
    onSuccess: (data) => {
      console.log('[useCreateManualEntry] Manual entry created:', data.entryId);
      
      const userId = data.userId;
      
      // Invalidate relevant queries to update UI
      queryClient.invalidateQueries({ queryKey: queryKeys.timeEntries(userId) });
    },
    onError: (error) => {
      console.error('[useCreateManualEntry] Manual entry creation failed:', error);
    },
  });
};

// Hook to fetch performed tasks for a specific time entry
// Used by: EntriesScreen to display tasks associated with each time entry
export const usePerformedTasks = (entryId: string | null) => {
  return useQuery({
    queryKey: ['performedTasks', entryId],
    queryFn: () => timeEntryService.fetchPerformedTasks(entryId!),
    enabled: !!entryId,
    staleTime: 15 * 60 * 1000, 
    gcTime: 30 * 60 * 1000,
  });
};

// Hook to fetch performed tasks for multiple time entries at once
// Used by: EntriesScreen to load tasks for all displayed entries
export const useMultiplePerformedTasks = (entryIds: string[]) => {
  return useQuery({
    queryKey: ['multiplePerformedTasks', entryIds],
    queryFn: () => timeEntryService.fetchMultiplePerformedTasks(entryIds),
    enabled: entryIds.length > 0,
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

// Mutation hook for editing time entries
// Used by: EditEntryModal to update pending time entries
export const useEditEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, data }: { 
      entryId: string; 
      data: {
        clockIn: string;
        clockOut: string;
        selectedTasks: string[];
        description: string;
      }
    }) => timeEntryService.editEntry(entryId, data),
    onSuccess: (updatedEntry) => {
      console.log('[useEditEntry] Entry edited successfully:', updatedEntry.entryId);
      
      const userId = updatedEntry.userId;
      
      // Invalidate relevant queries to update UI with new data
      queryClient.invalidateQueries({ queryKey: queryKeys.timeEntries(userId) });
      
      // Also invalidate performed tasks cache for the edited entry
      queryClient.invalidateQueries({ queryKey: ['performedTasks', updatedEntry.entryId] });
      
      // Invalidate bulk performed tasks queries that might include this entry
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          query.queryKey[0] === 'multiplePerformedTasks' &&
          Array.isArray(query.queryKey[1]) &&
          query.queryKey[1].includes(updatedEntry.entryId)
      });
    },
    onError: (error) => {
      console.error('[useEditEntry] Entry edit failed:', error);
    },
  });
};


  