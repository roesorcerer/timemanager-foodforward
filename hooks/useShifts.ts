import { useState, useCallback } from 'react';
import { API_URL } from '../config/env';

export interface Shift {
  id: number;
  userId: string;
  userName: string;
  clockIn: string;
  clockOut: string;
  taskId: string | null;
  description: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  hours_worked: number;
  isClockedIn: number;
  duration: number;
  createdAt: string;
  updatedAt: string;
}

export const useShifts = () => {
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [approvedShifts, setApprovedShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShifts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const pendingUrl = `${API_URL}/api/time/pending-shifts`;
      const recentUrl = `${API_URL}/api/time/recent-processed`;

      console.log('API_URL:', API_URL);
      console.log('Pending URL:', pendingUrl);
      console.log('Recent URL:', recentUrl);

      const [pendingResponse, approvedResponse] = await Promise.all([
        fetch(pendingUrl),
        fetch(recentUrl)
      ]);

      console.log('API Responses:', {
        pendingStatus: pendingResponse.status,
        pendingStatusText: pendingResponse.statusText,
        approvedStatus: approvedResponse.status,
        approvedStatusText: approvedResponse.statusText
      });

      if (!pendingResponse.ok) {
        throw new Error(`Failed to fetch pending shifts: ${pendingResponse.status} ${pendingResponse.statusText}`);
      }

      if (!approvedResponse.ok) {
        throw new Error(`Failed to fetch recent shifts: ${approvedResponse.status} ${approvedResponse.statusText}`);
      }

      const pendingData = await pendingResponse.json();
      const approvedData = await approvedResponse.json();

      console.log('Raw API Data:', {
        pending: pendingData,
        approved: approvedData
      });

      // Handle both array and object with entries property
      const pendingEntries = Array.isArray(pendingData) ? pendingData : (pendingData.entries || []);
      const approvedEntries = Array.isArray(approvedData) ? approvedData : (approvedData.entries || []);

      console.log('Processed Entries:', {
        pendingCount: pendingEntries.length,
        approvedCount: approvedEntries.length
      });

      // Ensure we're setting arrays
      setPendingShifts(Array.isArray(pendingEntries) ? pendingEntries : []);
      setApprovedShifts(Array.isArray(approvedEntries) ? approvedEntries : []);

      console.log('State after update:', {
        pendingShifts: pendingShifts.length,
        approvedShifts: approvedShifts.length
      });
    } catch (err) {
      console.error('Error in fetchShifts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch shifts');
    } finally {
      setLoading(false);
    }
  }, []);

  const approveShift = useCallback(async (shiftId: number) => {
    try {
      console.log('Approving shift:', shiftId);
      const response = await fetch(`${API_URL}/time/approve-shift`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shiftId,
          approvalStatus: 'approved'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to approve shift');
      }

      // Update local state
      setPendingShifts(prev => prev.filter(shift => shift.id !== shiftId));
      await fetchShifts(); // Refresh the data
      return true;
    } catch (err) {
      console.error('Error in approveShift:', err);
      setError(err instanceof Error ? err.message : 'Failed to approve shift');
      return false;
    }
  }, [fetchShifts]);

  const rejectShift = useCallback(async (shiftId: number, reason: string) => {
    try {
      console.log('Rejecting shift:', shiftId, 'with reason:', reason);
      const response = await fetch(`${API_URL}/time/approve-shift`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shiftId,
          approvalStatus: 'rejected',
          reason
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reject shift');
      }

      // Update local state
      setPendingShifts(prev => prev.filter(shift => shift.id !== shiftId));
      await fetchShifts(); // Refresh the data
      return true;
    } catch (err) {
      console.error('Error in rejectShift:', err);
      setError(err instanceof Error ? err.message : 'Failed to reject shift');
      return false;
    }
  }, [fetchShifts]);

  const calculateHours = useCallback((clockIn: string, clockOut: string) => {
    const start = new Date(clockIn);
    const end = new Date(clockOut);
    return Math.round((end.getTime() - start.getTime()) / 3600000);
  }, []);

  return {
    pendingShifts,
    approvedShifts,
    loading,
    error,
    fetchShifts,
    approveShift,
    rejectShift,
    calculateHours
  };
}; 