import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { API_URL } from '../config/env';
import { TimeEntry } from '../models/TimeEntry';
import {scheduleNotification, cancelAllNotifications} from '../utils/notifications'

export const useClockShift = (userId: string, maxWeeklyHours: number) => {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [timer, setTimer] = useState(0);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [loading, setLoading] = useState(false);
  const [clockInTime, setClockInTime] = useState<string>('');
  const closeTimeHour = 11; // 11:00 AM 

  const clearTimer = () => {
    if (intervalId) clearInterval(intervalId);
    setIntervalId(null);
  };

  const fetchUserEntries = useCallback(async (): Promise<TimeEntry[]> => {
    if (!userId) return [];
    const res = await fetch(`${API_URL}/time/entries/user/${userId}`);
    const data = await res.json();
    return data.entries || [];
  }, [userId]);

  const calculateWeeklyHours = (entries: TimeEntry[]) => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1);
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const weeklyLogs = entries.filter(entry => {
      const endTime = entry.clockOut || entry.clockIn;
      const date = new Date(endTime);
      return date >= startOfWeek && date <= endOfWeek && entry.duration;
    });

    const totalSeconds = weeklyLogs.reduce((acc, e) => acc + (e.duration || 0), 0);
    setWeeklyHours(totalSeconds / 3600);
  };

  const findActiveShift = (entries: TimeEntry[]) => {
    return entries.find(
      (e) => e.isClockedIn === 1 && (e.clockOut == null || e.clockOut === '')
    ) || null;
  };

  const refreshState = useCallback(async () => {
    setLoading(true);
    try {
      const entries = await fetchUserEntries();
      calculateWeeklyHours(entries);
      const active = findActiveShift(entries);

      if (active) {
        setIsClockedIn(true);
        setCurrentShift(active);
        const clockIn = new Date(active.clockIn).getTime();
        const now = Date.now();
        setTimer(Math.floor((now - clockIn) / 1000));
        clearTimer();
        const id = setInterval(() => setTimer(t => t + 1), 1000);
        setIntervalId(id);
      } else {
        setIsClockedIn(false);
        setCurrentShift(null);
        setTimer(0);
        clearTimer();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to refresh clock-in state.');
    } finally {
      setLoading(false);
    }
  }, [fetchUserEntries]);

  const clockIn = async () => {
    setLoading(true);
    try {
      const now = new Date().toISOString();
      const payload = {
        userId,
        clockInTime: now,
        isClockedIn: true,
        clockOutTime: null,
        hours_worked: null,
      };

      const res = await fetch(`${API_URL}/time/createtime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Clock-in failed');
      await refreshState();

      // Schedule notification 15 minutes before max time is reached
      const workedSecs = weeklyHours * 3600;
      const limitSecs = maxWeeklyHours * 3600;
      const secsUntilLimit = limitSecs - workedSecs;
      const notifyAt = new Date(Date.now() + (secsUntilLimit - 15 * 60) * 1000);
      if (notifyAt > new Date()) {
        await scheduleNotification(
          'Weekly Limit Approaching',
          'You will reach your weekly maximum hours in 15 minutes.',
          notifyAt
        );
      }

      // Schedule notification 1 hour after close time to clock out
      const nowDate = new Date();
      let closeNotify = new Date(now);
      closeNotify.setHours(closeTimeHour + 1, 0, 0, 0);
      if (closeNotify <= nowDate) {
        closeNotify.setDate(closeNotify.getDate() + 1);
      }
      await scheduleNotification(
        'Still Clock In after Close!',
        'Close time was an hour ago, and you are still clocked in!',
        closeNotify
      );

    } catch (err) {
      Alert.alert('Error', 'Clock in failed.');
    } finally {
      setLoading(false);
    }
  };

  const clockOut = async () => {
    setLoading(true);
    try {
      await cancelAllNotifications();
      const now = new Date().toISOString();
      const payload = {
        userId,
        clockOutTime: now,
      };

      const res = await fetch(`${API_URL}/time/updatetime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Clock-out failed');
      await refreshState();
    } catch (err) {
      Alert.alert('Error', 'Clock out failed.');
    } finally {
      setLoading(false);
    }
  };

  const clockOutWithDetails = async (taskId: string, description: string) => {
    if (!currentShift) {
      Alert.alert('Error', 'No active shift found to clock out.');
      return;
    }
  
    if (!taskId) {
      Alert.alert('Missing Task', 'Please select a task before clocking out.');
      return;
    }
  
    setLoading(true);
    try {
      const now = new Date().toISOString();
      const payload = {
        userId,
        shiftId: currentShift.id,
        clockOutTime: now,
        taskId,
        description,
      };
  
      const res = await fetch(`${API_URL}/time/updatetime`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
  
      if (!res.ok) throw new Error('Clock-out failed');
      await refreshState();
    } catch (err) {
      Alert.alert('Error', 'Clock-out failed.');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchLatestShift = async () => {
    try {
      const res = await fetch(`${API_URL}/time/entries/user/${userId}`);
      const data = await res.json();
      const entries: TimeEntry[] = data.entries;
  
      if (entries.length === 0) return;
  
      // Sort by createdAt DESC to get most recent entry
      const latest = entries.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0];
  
      if (latest.isClockedIn && !latest.clockOut) {
        setIsClockedIn(true);
        setCurrentShift(latest);
        setClockInTime(new Date(latest.clockIn).toLocaleTimeString());
  
        const now = Date.now();
        const clockIn = new Date(latest.clockIn).getTime();
        setTimer(Math.floor((now - clockIn) / 1000));
      } else {
        setIsClockedIn(false);
      }
    } catch (err) {
      console.error('Failed to fetch latest shift:', err);
    }
  };
  useEffect(() => {
    if (userId) refreshState(); fetchLatestShift();
    return () => clearTimer();
  }, [userId]);

  return {
    isClockedIn,
    currentShift,
    timer,
    weeklyHours,
    maxWeeklyHours,
    loading,
    clockIn,
    clockOut,
    clockOutWithDetails,
  };
};
