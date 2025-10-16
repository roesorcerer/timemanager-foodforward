import { useState, useEffect, useCallback } from 'react';
import { TimeEntry } from '../models/TimeEntry';
import { User } from '../models/User';
import { Task } from '../models/Task';
import { API_URL } from '../config/env';
import { useTasks } from './useTasks';

interface Shift extends TimeEntry {
  userName: string;
  taskName?: string;
}

export const useAdminDashboard = (userId: string) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userTimeEntries, setUserTimeEntries] = useState<TimeEntry[]>([]);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [approvedShifts, setApprovedShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { tasks } = useTasks();

  const fetchData = useCallback(async () => {
    if (!userId) {
      console.warn('No user ID provided to useAdminDashboard');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('Fetching data for admin dashboard');

      // Fetch all data in parallel - for admin, we fetch all entries
      const [usersResponse, entriesResponse] = await Promise.all([
        fetch(`${API_URL}/api/manager/employees`),
        fetch(`${API_URL}/api/time/`) // Fetch all entries for admin - corrected endpoint
      ]);

      if (!usersResponse.ok) throw new Error('Failed to fetch users');
      if (!entriesResponse.ok) throw new Error('Failed to fetch time entries');

      const [usersData, entriesData] = await Promise.all([
        usersResponse.json(),
        entriesResponse.json()
      ]);

      // Debug logging
      console.log('[useAdminDashboard] Raw entries data:', entriesData);
      console.log('[useAdminDashboard] Raw users data:', usersData);

      // Extract arrays from nested response objects
      const usersArray = Array.isArray(usersData.employees) ? usersData.employees : [];
      const entriesArray = Array.isArray(entriesData) ? entriesData : [];

      console.log('[useAdminDashboard] Processed entries array:', entriesArray);
      console.log('[useAdminDashboard] Processed users array:', usersArray);

      // Add user names and task names to entries
      const entriesWithUserNames = entriesArray.map(entry => {
        // Calculate duration if clockOut exists
        let duration = 0;
        if (entry.clockOut) {
          const clockIn = new Date(entry.clockIn);
          const clockOut = new Date(entry.clockOut);
          duration = (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60); // Convert to hours
        }

        // Find task name from tasks array - handle cases where taskId might not exist
        const taskId = entry.taskId || entry.taskIds?.id || entry.taskIds?.name;
        const task = taskId ? tasks.find(t => t.id === taskId || t.id.toString() === taskId.toString()) : null;
        const taskName = task ? task.name : (entry.taskIds?.name || 'No task specified');

        return {
          ...entry,
          userName: usersArray.find((u: User) => u.id === entry.userId)?.name || 'Unknown User',
          taskName: taskName,
          hours_worked: duration // Update hours_worked with calculated duration
        };
      });

      console.log('[useAdminDashboard] Entries with usernames and duration:', entriesWithUserNames);

      // Sort entries by updatedAt time (most recent first) and filter for approved/rejected shifts
      const sortedApprovedEntries = entriesWithUserNames
        .filter(entry => entry.approvalStatus === 'approved' && entry.clockOut)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

      const sortedRejectedEntries = entriesWithUserNames
        .filter(entry => entry.approvalStatus === 'rejected' && entry.clockOut)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

      const sortedPendingEntries = entriesWithUserNames
        .filter(entry => entry.approvalStatus === 'pending' && entry.clockOut)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

      console.log('[useAdminDashboard] Sorted approved entries:', sortedApprovedEntries);
      console.log('[useAdminDashboard] Sorted rejected entries:', sortedRejectedEntries);
      console.log('[useAdminDashboard] Sorted pendingentries:', sortedPendingEntries);

      setUsers(usersArray);
      setUserTimeEntries(sortedApprovedEntries);
      setPendingShifts(entriesWithUserNames.filter(shift => shift.approvalStatus === 'pending'));
      setApprovedShifts([...sortedApprovedEntries, ...sortedRejectedEntries]);

    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [userId, tasks]); // Add tasks to dependency array

  // Only fetch data when userId changes
  useEffect(() => {
    if (userId) {
      console.log('Initializing dashboard data for admin');
      fetchData();
    }
  }, [userId, fetchData]);

  const refresh = useCallback(async () => {
    console.log('Refreshing dashboard data');
    await fetchData();
  }, [fetchData]);

  const approveShift = async (shiftId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/time/approve-shift`, {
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

      await refresh();
    } catch (error) {
      console.error('Error approving shift:', error);
      throw error;
    }
  };

  const rejectShift = async (shiftId: string, reason: string) => {
    try {
      const response = await fetch(`${API_URL}/api/time/approve-shift`, {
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

      await refresh();
    } catch (error) {
      console.error('Error rejecting shift:', error);
      throw error;
    }
  };

  return {
    users,
    selectedUser,
    userTimeEntries,
    pendingShifts,
    approvedShifts,
    loading,
    error,
    refresh,
    approveShift,
    rejectShift,
  };
};
