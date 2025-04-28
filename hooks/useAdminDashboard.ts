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
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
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
      
      const requestUrl = `${API_URL}/api/time/latest-completed`;
      console.log('[useAdminDashboard] API_URL:', API_URL);
      console.log('[useAdminDashboard] Full request URL:', requestUrl);
      
      const response = await fetch(requestUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch dashboard data: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('[useAdminDashboard] Received data:', data);
      
      setDashboardData({
        latestEntries: data.latestEntries || [],
        mostRecent: data.mostRecent || null
      });
    } catch (err) {
      console.error('[useAdminDashboard] Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchShifts();
    const interval = setInterval(() => {
      fetchData();
      fetchShifts();
    }, 60000);
    return () => clearInterval(interval);
  }, [fetchShifts]);

  // 1. Latest 3 completed shifts
  const latestCompletedEntries = dashboardData.latestEntries
    .filter(e => e.clockOut)
    .sort((a, b) => new Date(b.clockOut!).getTime() - new Date(a.clockOut!).getTime())
    .slice(0, 3);

  // 2. Most recent clock-in or out
  const mostRecentActivity = [...dashboardData.latestEntries]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0] || null;

  // 5. Export entries to CSV
  const generateCSVReport = () => {
    const headers = ['Name', 'Clock In', 'Clock Out', 'Duration (mins)', 'Task', 'Description', 'Status'];
    const rows = dashboardData.latestEntries.map(e => [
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
    loading,
    error,
    latestCompletedEntries,
    mostRecentActivity,
    pendingShifts,
    approvedShifts,
    shiftsLoading,
    shiftsError,
    fetchShifts,
    approveShift,
    rejectShift,
    calculateHours,
    generateCSVReport,
    refreshData: fetchData
  };
};
