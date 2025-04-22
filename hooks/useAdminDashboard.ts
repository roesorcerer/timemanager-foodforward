import { useState, useEffect } from 'react';
import { API_URL } from '../config/env';
import { TimeEntry } from '../models/TimeEntry';
import { User } from '../models/Users';
import { useShifts } from '../hooks/useShifts';

type EnrichedEntry = TimeEntry & {
  userName: string;
  taskName?: string;
};

interface DashboardData {
  latestEntries: EnrichedEntry[];
  mostRecent: EnrichedEntry | null;
}

export const useAdminDashboard = () => {
  const [entries, setEntries] = useState<EnrichedEntry[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<{
    latestEntries: TimeEntry[];
    mostRecent: TimeEntry | null;
  }>({
    latestEntries: [],
    mostRecent: null
  });

  const {
    pendingShifts,
    approvedShifts,
    loading: shiftsLoading,
    error: shiftsError,
    fetchShifts,
    approveShift,
    rejectShift,
    calculateHours
  } = useShifts();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_URL}/time/latest-completed`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      setDashboardData({
        latestEntries: data.latestEntries || [],
        mostRecent: data.mostRecent || null
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  // 1. Latest 3 completed shifts
  const latestCompletedEntries = entries
    .filter(e => e.clockOut)
    .sort((a, b) => new Date(b.clockOut!).getTime() - new Date(a.clockOut!).getTime())
    .slice(0, 3);

  // 2. Most recent clock-in or out
  const mostRecentActivity = [...entries]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0] || null;

  // 5. Export entries to CSV
  const generateCSVReport = () => {
    const headers = ['Name', 'Clock In', 'Clock Out', 'Duration (mins)', 'Task', 'Description', 'Status'];
    const rows = entries.map(e => [
      e.userName,
      e.clockIn,
      e.clockOut || '',
      ((e.duration || 0) / 60).toFixed(1),
      e.taskName || e.taskId || '',
      e.description || '',
      e.approvalStatus,
    ]);
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  };

  return {
    entries,
    users,
    loading,
    error,
    latestCompletedEntries: dashboardData.latestEntries,
    mostRecentActivity: dashboardData.mostRecent,
    pendingShifts,
    approvedShifts,
    shiftsLoading,
    shiftsError,
    fetchShifts,
    approveShift,
    rejectShift,
    calculateHours,
    generateCSVReport,
    refetch: fetchData,
    refreshData: fetchData
  };
};
