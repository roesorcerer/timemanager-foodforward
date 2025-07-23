import { useState, useCallback, useEffect } from 'react';
import { TimeEntry } from '../models/TimeEntry';
import { API_URL } from '../config/env';
import { Shift } from '../models/Shift';

export const useTimeManagement = (userId: string) => {
  const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [approvedShifts, setApprovedShifts] = useState<Shift[]>([]);

  const fetchUserData = useCallback(async () => {
    if (!userId) {
      console.warn('No user ID provided to fetchUserData');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching data for user:', userId);
      
      // Fetch only user entries
      const entriesResponse = await fetch(`${API_URL}/api/time/entries/user/${userId}`);

      if (!entriesResponse.ok) throw new Error('Failed to fetch user entries');

      const entriesData = await entriesResponse.json();

      console.log('Entries data:', {
        count: Array.isArray(entriesData) ? entriesData.length : (entriesData.entries || []).length,
        sample: Array.isArray(entriesData) ? entriesData[0] : entriesData.entries?.[0],
        raw: entriesData,
        userId: userId
      });

      // Process entries
      const entries = Array.isArray(entriesData) ? entriesData : (entriesData.entries || []);
      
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

      // Fetch shifts separately for admin functionality
      const shiftsResponse = await fetch(`${API_URL}/api/time/entries`);
      if (!shiftsResponse.ok) throw new Error('Failed to fetch shifts');
      const shiftsData = await shiftsResponse.json();

      // Process shifts
      const shifts = Array.isArray(shiftsData) ? shiftsData : (shiftsData.entries || []);
      console.log('Total shifts fetched:', {
        count: shifts.length,
        sample: shifts[0],
        raw: shiftsData
      });

      // Process pending and approved shifts
      const processedPending = shifts
        .filter((shift: any) => shift.approvalStatus === 'pending')
        .map((shift: any) => ({
          ...shift,
          userName: shift.userName || 'Unknown'
        }));
      
      const processedApproved = shifts
        .filter((shift: any) => shift.approvalStatus === 'approved')
        .map((shift: any) => ({
          ...shift,
          userName: shift.userName || 'Unknown'
        }));

      setPendingShifts(processedPending);
      setApprovedShifts(processedApproved);
      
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
      const response = await fetch(`${API_URL}/api/time/approve-shift`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shiftId,
          approvalStatus: 'approved'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to approve shift: ${response.status}`);
      }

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

  return {
    userEntries,
    currentShift,
    isClockedIn,
    setIsClockedIn,
    loading,
    error,
    pendingShifts,
    approvedShifts,
    fetchUserData,
    approveShift,
    rejectShift,
    refresh
  };
}; 