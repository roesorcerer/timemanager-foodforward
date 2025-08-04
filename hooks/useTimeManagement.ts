import { useState, useCallback, useEffect } from 'react';
import { TimeEntry } from '../models/TimeEntry';
import { API_URL } from '../config/env';
import TimeService from '../services/timeService';
import { Alert } from 'react-native';

export const useTimeManagement = (userId: string) => {
  const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weeklyShifts, setWeeklyShifts] = useState<TimeEntry[]>([]);
  const [weekRangeLabel, setWeekRangeLabel] = useState<string>('');
  const [clockInTime, setClockInTime] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);


  const startTimer = (startTime: string) => {
   if (intervalId) {
      clearInterval(intervalId);
    }

    setClockInTime(startTime);

    // Immediately calculate elapsed time
    const startTimestamp = new Date(startTime).getTime();

    setElapsedTime(() => {
      const secondsElapsed = Math.floor((Date.now() - startTimestamp) / 1000);
      return secondsElapsed;
    });

    const interval = setInterval(() => {
      const secondsElapsed = Math.floor((Date.now() - startTimestamp) / 1000);
      setElapsedTime(secondsElapsed);
    }, 1000);

    setIntervalId(interval);
    };



  const stopTimer = () => {
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
    setElapsedTime(0);
    setClockInTime(null);
  };

  const fetchUserData = useCallback(async () => {
    if (!userId) {
      console.warn('No user ID provided to fetchUserData');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('Fetching data for user:', userId);

      const entries = await TimeService.fetchUserEntries(userId);

      console.log(`Fetched ${entries.length} entries`);
      setUserEntries(entries);
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  }, [userId]);


  useEffect(() => {
    if (userId) {
      console.log('Initializing data fetch for user:', userId);
      fetchUserData();
    }
  }, [userId, fetchUserData]);

  const refresh = useCallback(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId, fetchUserData]);

  const approveShift = useCallback(async (shiftId: string) => {
    try {
      await TimeService.approveEntry(shiftId);
    await fetchUserData();
    } catch (err) {
      console.error('Error approving shift:', err);
      setError(err instanceof Error ? err.message : 'Failed to approve shift');
    }
  }, [fetchUserData]);


  const rejectShift = useCallback(async (shiftId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/time/approve-shift`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shiftId,
          approvalStatus: 'rejected'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to reject shift: ${response.status}`);
      }

      await fetchUserData();
    } catch (err) {
      console.error('Error rejecting shift:', err);
      setError(err instanceof Error ? err.message : 'Failed to reject shift');
    }
  }, [fetchUserData]);

  const createManualEntry = useCallback(async (entry: Omit<TimeEntry, 'entryId'>) => {
    try {
      setLoading(true);
      setError(null);
      const createdEntry = await TimeService.createManualEntry(entry);
      return createdEntry;
    } catch (err) {
      console.error('Error creating manual entry:', err);
      setError(err instanceof Error ? err.message : 'Failed to create manual entry');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUserData]);

  const fetchWeeklyData = useCallback(async () => {
    if (!userId) return;

    try {
      const { entries, weekLabel } = await TimeService.fetchWeeklyShifts(userId);
      setWeeklyShifts(entries);
      setWeekRangeLabel(weekLabel); 
    } catch (err) {
      console.error('Error fetching weekly shifts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch weekly shifts');
    }
    }, [userId]);
    

  const clockIn = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const newEntry = await TimeService.clockIn(userId);
      setCurrentShift(newEntry);
      setIsClockedIn(true);
      startTimer(newEntry.clockIn);

    } catch (err) {
      console.error('[useTimeManagement] clockIn error:', err);
      Alert.alert('Error', 'Failed to clock in');
    } finally {
      setLoading(false);
    }
  };


  const clockOutWithDetails = async (taskIds: string[], description: string) => {
    if (!currentShift || !userId) return;

    setLoading(true);

    try {
      const now = new Date().toISOString();
      const clockInTime = new Date(currentShift.clockIn).getTime();
      const clockOutTime = new Date(now).getTime();
      const duration = Math.floor((clockOutTime - clockInTime) / 1000);

      const updatedEntry = await TimeService.updateEntry(currentShift.entryId, {
        clockOut: now,
        duration,
        hours_worked: duration / 3600,
        description,
        isClockedIn: 0,
        updatedAt: now,
      });

      await TimeService.savePerformedTasks(currentShift.entryId, taskIds);

      stopTimer();
      setCurrentShift(null);
      setIsClockedIn(false);

      const updatedEntries = userEntries.map(entry =>
        entry.entryId === currentShift.entryId ? updatedEntry : entry
      );
      setUserEntries(updatedEntries);
    } catch (err: any) {
      console.error('[useTimeManagement] clockOut error:', err);
      Alert.alert('Error', err.message || 'Clock out failed.');
    } finally {
      setLoading(false);
    }
  };


  return {
    userEntries,
    currentShift,
    isClockedIn,
    setIsClockedIn,
    loading,
    error,
    fetchUserData,
    fetchWeeklyData,
    approveShift,
    rejectShift,
    weeklyShifts,
    createManualEntry,
    weekRangeLabel,
    refresh,
    clockIn,
    clockOutWithDetails,
    elapsedTime,
    clockInTime,


  };
}; 