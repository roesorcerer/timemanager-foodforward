import { useState, useEffect, useCallback } from 'react';
import { TimeService } from '../services/timeService';
import { TimeEntry, Shift } from '../types/time';

export const useTimeManagement = (userId?: string) => {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [approvedShifts, setApprovedShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserData = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const entries = await TimeService.fetchUserEntries(userId);
      setUserEntries(entries);
      
      const activeShift = entries.find(entry => !entry.clockOut);
      setIsClockedIn(!!activeShift);
      setCurrentShift(activeShift || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const fetchShifts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { pending, approved } = await TimeService.fetchShifts();
      setPendingShifts(pending);
      setApprovedShifts(approved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch shifts');
    } finally {
      setLoading(false);
    }
  }, []);

  const clockIn = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const newEntry = await TimeService.clockIn(userId);
      if (newEntry) {
        setCurrentShift(newEntry);
        setIsClockedIn(true);
        await fetchUserData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clock in');
    } finally {
      setLoading(false);
    }
  }, [userId, fetchUserData]);

  const clockOut = useCallback(async (taskId?: string, description?: string) => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const updatedEntry = await TimeService.clockOut(userId, taskId, description);
      if (updatedEntry) {
        setCurrentShift(null);
        setIsClockedIn(false);
        await fetchUserData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clock out');
    } finally {
      setLoading(false);
    }
  }, [userId, fetchUserData]);

  useEffect(() => {
    fetchUserData();
    fetchShifts();
  }, [fetchUserData, fetchShifts]);

  return {
    isClockedIn,
    currentShift,
    userEntries,
    pendingShifts,
    approvedShifts,
    loading,
    error,
    clockIn,
    clockOut,
    refresh: () => {
      fetchUserData();
      fetchShifts();
    }
  };
}; 