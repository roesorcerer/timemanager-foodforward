import { useState, useCallback, useEffect } from 'react';
import { TimeEntry } from '../models/TimeEntry';
import { API_URL } from '../config/env';
import TimeService from '../services/timeService';

export const useTimeManagement = (userId: string) => {
  const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weeklyShifts, setWeeklyShifts] = useState<TimeEntry[]>([]);
  const [weekRangeLabel, setWeekRangeLabel] = useState<string>('');


  const fetchUserData = useCallback(async () => {
    if (!userId) {
      console.warn('No user ID provided to fetchUserData');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching data for user:', userId);
      
      // Fetch only user entries (using a service)
      const entries = await TimeService.fetchUserEntries(userId);
      
      // Find active shift - check both isClockedIn and clockOut fields
      const activeShift = entries.find((entry: TimeEntry) => {
        const isActive = entry.isClockedIn === 1 && (!entry.clockOut || entry.clockOut === '');
        console.log('Checking entry for active status:', {
          entryId: entry.entryId,
          isClockedIn: entry.isClockedIn,
          clockOut: entry.clockOut,
          isActive,
          clockIn: entry.clockIn,
          userId: entry.userId
        });
        return isActive;
      });
      
      console.log('Active shift found:', activeShift);
      
      const isCurrentlyClocked = Boolean(activeShift);
      console.log('Setting isClockedIn state to:', isCurrentlyClocked);
      
      // Update states atomically
      setUserEntries(entries);
      setCurrentShift(activeShift || null);
      setIsClockedIn(isCurrentlyClocked);

      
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
    refresh
  };
}; 