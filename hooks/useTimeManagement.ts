import { useState, useCallback } from 'react';
import { Platform } from 'react-native';
import { API_URL } from '../config/env';
import { sendShiftNotification } from '../utils/notifications';
import { TimeEntry } from '../models/TimeEntry';

export const useTimeManagement = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const approveShift = async (shiftId: string, userId: string, employeeName: string) => {
    setLoading(true);
    try {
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

      // Try to send notification, but don't fail if it doesn't work
      try {
        await sendShiftNotification(
          userId,
          'Shift Approved',
          `Your shift has been approved by the manager.`
        );
      } catch (notificationError) {
        console.warn('Failed to send notification:', notificationError);
        // Continue execution even if notification fails
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve shift');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const rejectShift = async (shiftId: string, userId: string, employeeName: string, reason: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/time/approve-shift`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shiftId,
          approvalStatus: 'rejected',
          rejectionReason: reason
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reject shift');
      }

      // Try to send notification, but don't fail if it doesn't work
      try {
        await sendShiftNotification(
          userId,
          'Shift Rejected',
          `Your shift was not approved. Reason: ${reason}`
        );
      } catch (notificationError) {
        console.warn('Failed to send notification:', notificationError);
        // Continue execution even if notification fails
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject shift');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getPendingShifts = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/time/pending-shifts`);
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server response:', errorData);
        throw new Error(errorData.error || 'Failed to fetch pending shifts');
      }
      const data = await response.json();
      console.log('Fetched pending shifts:', data);
      return data.entries || data; // Return either entries array or the full data
    } catch (error) {
      console.error('Error fetching pending shifts:', error);
      throw error;
    }
  }, []);

  const getRecentlyProcessedShifts = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/time/recent-processed`);
      if (!response.ok) {
        throw new Error('Failed to fetch recent shifts');
      }
      const data = await response.json();
      console.log('Fetched recent shifts:', data);
      return data.entries || data; // Return either entries array or the full data
    } catch (error) {
      console.error('Error fetching recent shifts:', error);
      return [];
    }
  }, []);

  return {
    loading,
    error,
    getPendingShifts,
    getRecentlyProcessedShifts,
    approveShift,
    rejectShift
  };
}; 