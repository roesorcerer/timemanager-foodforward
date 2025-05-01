import { useState, useCallback, useEffect } from 'react';
import { User } from '../models/User';
import { useUserList } from './useUsersList';
import { useTimeManagement } from './useTimeManagement';
import { TimeEntry } from '../models/TimeEntry';
import { API_URL } from '../config/env';

export const useAdminDashboard = () => {
  const { users, loading: usersLoading, error: usersError, refreshUsers } = useUserList();
  const { 
    pendingShifts, 
    approvedShifts, 
    loading: shiftsLoading, 
    error: shiftsError, 
    fetchShifts,
    approveShift,
    rejectShift
  } = useTimeManagement('');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userTimeEntries, setUserTimeEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserTimeEntries = useCallback(async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_URL}/api/time/user/${userId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch user time entries: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setUserTimeEntries(Array.isArray(data) ? data : (data.entries || []));
    } catch (err) {
      console.error('Error in fetchUserTimeEntries:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch user time entries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUsers();
    fetchShifts();
  }, [refreshUsers, fetchShifts]);

  const handleUserSelect = useCallback((user: User) => {
    setSelectedUser(user);
    fetchUserTimeEntries(user.id);
  }, [fetchUserTimeEntries]);

  return {
    users,
    selectedUser,
    userTimeEntries,
    pendingShifts,
    approvedShifts,
    loading: loading || usersLoading || shiftsLoading,
    error: error || usersError || shiftsError,
    handleUserSelect,
    approveShift,
    rejectShift,
    refresh: () => {
      refreshUsers();
      fetchShifts();
      if (selectedUser) {
        fetchUserTimeEntries(selectedUser.id);
      }
    }
  };
};
