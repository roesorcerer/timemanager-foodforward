// React Query hooks for time entry management
// These hooks provide caching, loading states, and error handling automatically
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timeEntryService } from '@/services/timeEntryService';
import { userStorageService } from '@/services/userStorageService';

// Query keys for React Query cache management
// These keys are used by React Query to identify and cache different data sets
export const queryKeys = {
  user: (userId: string) => ['user', userId],
  timeEntries: (userId: string) => ['timeEntries', userId],
  activeShift: (userId: string) => ['activeShift', userId],
  tasks: () => ['tasks'],
  weeklyData: (userId: string) => ['weeklyData', userId],
  authenticatedUser: () => ['authenticatedUser'],
} as const;

// Hook to get currently authenticated user from AsyncStorage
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
// Used by: Weekly progress calculations (UserHomeScreen)
export const useTimeEntries = (userId: string | null) => {
  return useQuery({
    queryKey: queryKeys.timeEntries(userId || ''),
    queryFn: () => timeEntryService.fetchUserTimeEntries(userId!),
    enabled: !!userId,
  });
};

// Hook to fetch currently active shift (if any)
// Used by: Timer and Clock button state (UserHomeScreen)
export const useActiveShift = (userId: string | null) => {
  return useQuery({
    queryKey: queryKeys.activeShift(userId || ''),
    queryFn: () => timeEntryService.fetchActiveShift(userId!),
    enabled: !!userId,
  });
};

// Hook to fetch available tasks for selection
// Used by: ClockOutModal and ManualEntryModal
export const useTasks = () => {
  return useQuery({
    queryKey: queryKeys.tasks(),
    queryFn: () => timeEntryService.fetchTasks(),
    staleTime: 15 * 60 * 1000, // Tasks don't change often
    gcTime: 30 * 60 * 1000, 
  });
};

// Hook to calculate weekly data from time entries
// Used by: UserHomeScreen progress bar
export const useWeeklyData = (userId: string | null) => {
  const { data: user } = useUser(userId);
  const { data: timeEntries = [] } = useTimeEntries(userId);

  return useQuery({
    queryKey: queryKeys.weeklyData(userId || ''),
    queryFn: () => timeEntryService.calculateWeeklyData(timeEntries, user?.max_hours || 10),
    enabled: !!userId && !!user && timeEntries.length >= 0,
  });
};

// Mutation hook for clocking in
// Used by: Clock In Button (UserHomeScreen)
export const useClockIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => timeEntryService.clockIn(userId),
    onSuccess: (data, userId) => {
      console.log('[useClockIn] Clock in successful:', data.entryId);
      
      // Invalidate and refetch relevant queries to update UI
      queryClient.invalidateQueries({ queryKey: queryKeys.timeEntries(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.activeShift(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyData(userId) });
    },
    onError: (error) => {
      console.error('[useClockIn] Clock in failed:', error);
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
      queryClient.invalidateQueries({ queryKey: queryKeys.activeShift(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyData(userId) });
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
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyData(userId) });
    },
    onError: (error) => {
      console.error('[useCreateManualEntry] Manual entry creation failed:', error);
    },
  });
};
