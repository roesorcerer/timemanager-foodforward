import { useState, useEffect } from 'react';
import { TimeEntry } from '../models/TimeEntry';
import { User } from '../models/User';
import { API_URL } from '../config/env';

interface Shift extends TimeEntry {
  userName: string;
}

export const useAdminDashboard = (userId: string) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userTimeEntries, setUserTimeEntries] = useState<TimeEntry[]>([]);
  const [pendingShifts, setPendingShifts] = useState<Shift[]>([]);
  const [approvedShifts, setApprovedShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log('useAdminDashboard called with userId:', userId);

  const fetchData = async () => {
    // Reset state when userId changes
    setUsers([]);
    setUserTimeEntries([]);
    setPendingShifts([]);
    setApprovedShifts([]);
    setError(null);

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
        fetch(`${API_URL}/api/time/entries`) // Fetch all entries for admin
      ]);

      if (!usersResponse.ok) throw new Error('Failed to fetch users');
      if (!entriesResponse.ok) throw new Error('Failed to fetch time entries');

      const [usersData, entriesData] = await Promise.all([
        usersResponse.json(),
        entriesResponse.json()
      ]);

      console.log('Users data:', usersData);
      console.log('Entries data:', entriesData);

      // Extract arrays from nested response objects
      const usersArray = Array.isArray(usersData.employees) ? usersData.employees : [];
      const entriesArray = Array.isArray(entriesData) ? entriesData : [];

      // Add user names to entries
      const entriesWithUserNames = entriesArray.map(entry => ({
        ...entry,
        userName: usersArray.find((u: User) => u.id === entry.userId)?.name || 'Unknown User'
      }));

      setUsers(usersArray);
      setUserTimeEntries(entriesWithUserNames);
      setPendingShifts(entriesWithUserNames.filter(shift => !shift.approved));
      setApprovedShifts(entriesWithUserNames.filter(shift => shift.approved));

      console.log('Processed data:', {
        users: usersArray.length,
        entries: entriesWithUserNames.length,
        pending: entriesWithUserNames.filter(shift => !shift.approved).length,
        approved: entriesWithUserNames.filter(shift => shift.approved).length
      });
    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      console.log('Initializing dashboard data for admin');
      fetchData();
    }
  }, [userId]);

  const refresh = async () => {
    console.log('Refreshing dashboard data');
    await fetchData();
  };

  const approveShift = async (shiftId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/time/entries/${shiftId}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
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
      const response = await fetch(`${API_URL}/api/time/entries/${shiftId}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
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
