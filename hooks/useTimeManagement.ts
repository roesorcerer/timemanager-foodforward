import { useState, useCallback, useEffect } from 'react';
import timeService from '../services/timeService';
import { TimeEntry } from '../models/TimeEntry';
import { API_URL } from '../config/env';

export interface Shift extends TimeEntry {
  userName: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  isClockedIn: number;
}

export const useTimeManagement = (userId: string) => {
  const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [approvedShifts, setApprovedShifts] = useState<Shift[]>([]);

  const fetchUserData = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const entries = await timeService.fetchUserEntries(userId);
      setUserEntries(entries);
      
      const activeShift = entries.find((entry: TimeEntry) => !entry.clockOut);
      setIsClockedIn(!!activeShift);
      setCurrentShift(activeShift || null);
    } catch (err) {
      console.error('Error in fetchUserData:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const fetchShifts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { pending, approved } = await timeService.fetchShifts();
      // Ensure the data is properly typed as Shift[]
      const typedPending = pending.map(entry => ({
        ...entry,
        userName: entry.userName || '',
        approvalStatus: entry.approvalStatus || 'pending',
        isClockedIn: entry.isClockedIn || 0
      })) as Shift[];
      
      const typedApproved = approved.map(entry => ({
        ...entry,
        userName: entry.userName || '',
        approvalStatus: entry.approvalStatus || 'approved',
        isClockedIn: entry.isClockedIn || 0
      })) as Shift[];

      setPendingShifts(typedPending);
      setApprovedShifts(typedApproved);
    } catch (err) {
      console.error('Error in fetchShifts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch shifts');
    } finally {
      setLoading(false);
    }
  }, []);

  const approveShift = useCallback(async (shiftId: number) => {
    try {
      await timeService.approveEntry(shiftId);
      setPendingShifts(prev => prev.filter(shift => shift.id !== shiftId));
      await fetchShifts();
      return true;
    } catch (err) {
      console.error('Error in approveShift:', err);
      setError(err instanceof Error ? err.message : 'Failed to approve shift');
      return false;
    }
  }, [fetchShifts]);

  const rejectShift = useCallback(async (shiftId: number, reason: string) => {
    try {
      await timeService.rejectEntry(shiftId, reason);
      setPendingShifts(prev => prev.filter(shift => shift.id !== shiftId));
      await fetchShifts();
      return true;
    } catch (err) {
      console.error('Error in rejectShift:', err);
      setError(err instanceof Error ? err.message : 'Failed to reject shift');
      return false;
    }
  }, [fetchShifts]);

  const clockIn = useCallback(async () => {
    try {
      setError(null);
      
      const newEntry = await timeService.clockIn(userId);
      if (newEntry) {
        setCurrentShift(newEntry);
        setIsClockedIn(true);
        await fetchUserData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clock in');
    }
  }, [userId, fetchUserData]);

  const clockOut = useCallback(async (taskId?: string, description?: string) => {
    try {
      setError(null);
      
      const updatedEntry = await timeService.clockOut(userId, taskId, description);
      if (updatedEntry) {
        setCurrentShift(null);
        setIsClockedIn(false);
        await fetchUserData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clock out');
    }
  }, [userId, fetchUserData]);

  const calculateHours = useCallback((clockIn: string, clockOut: string) => {
    const start = new Date(clockIn);
    const end = new Date(clockOut);
    return Math.round((end.getTime() - start.getTime()) / 3600000);
  }, []);

  return {
    userEntries,
    currentShift,
    isClockedIn,
    loading,
    error,
    pendingShifts,
    approvedShifts,
    fetchUserData,
    fetchShifts,
    clockIn,
    clockOut,
    approveShift,
    rejectShift,
    calculateHours,
    refresh: fetchUserData
  };
}; 