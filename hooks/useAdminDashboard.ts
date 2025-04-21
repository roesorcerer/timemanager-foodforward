import { useState, useEffect } from 'react';
import { API_URL } from '../config/env';
import { TimeEntry } from '../models/TimeEntry';
import { User } from '../models/Users';

type EnrichedEntry = TimeEntry & {
  userName: string;
};

export const useAdminDashboard = () => {
  const [entries, setEntries] = useState<EnrichedEntry[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [entryRes, userRes] = await Promise.all([
        fetch(`${API_URL}/time/entries`),
        fetch(`${API_URL}/users`),
      ]);

      const entryData = await entryRes.json();
      const userData = await userRes.json();

      const enriched: EnrichedEntry[] = (entryData.entries || []).map((e: TimeEntry) => {
        const user = (userData.users || []).find((u: User) => u.id === e.userId);
        return {
          ...e,
          userName: user?.name || e.userId,
        };
      });

      setEntries(enriched);
      setUsers(userData.users || []);
    } catch (err) {
      console.error('Failed to fetch admin dashboard data:', err);
      setError('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 1. Latest 3 completed shifts
  const latestCompletedEntries = entries
    .filter(e => e.clockOut)
    .sort((a, b) => new Date(b.clockOut!).getTime() - new Date(a.clockOut!).getTime())
    .slice(0, 3);

  // 2. Most recent clock-in or out
  const mostRecentActivity = [...entries]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0] || null;

  // 3. All pending approval shifts
  const pendingShifts = entries.filter(e => e.approved == null);

  // 4. Admin approves/rejects shift
  const approveOrRejectShift = async (shiftId: number, action: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`${API_URL}/time/approve-shift`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId, approvalStatus: action }),
      });

      if (!res.ok) {
        console.error('Failed to update approval status');
        return false;
      }

      // Update local entries without refetch
      setEntries(prev =>
        prev.map(e =>
          e.id === shiftId ? { ...e, approvalStatus: action } : e
        )
      );

      return true;
    } catch (err) {
      console.error('Error approving/rejecting shift:', err);
      return false;
    }
  };

  // 5. Export entries to CSV
  const generateCSVReport = () => {
    const headers = ['Name', 'Clock In', 'Clock Out', 'Duration (mins)', 'Task', 'Description', 'Approval'];
    const rows = entries.map(e => [
      e.userName,
      e.clockIn,
      e.clockOut || '',
      ((e.duration || 0) / 60).toFixed(1),
      e.taskId || '',
      e.description || '',
      e.approved || 'pending',
    ]);
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  };

  return {
    entries,
    users,
    loading,
    error,
    latestCompletedEntries,
    mostRecentActivity,
    pendingShifts,
    approveOrRejectShift,
    generateCSVReport,
    refetch: fetchData,
  };
};
