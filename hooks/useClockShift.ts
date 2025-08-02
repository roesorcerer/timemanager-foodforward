import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { API_URL } from '../config/env';
import { TimeEntry } from '../models/TimeEntry';
import {scheduleNotification, cancelAllNotifications} from '../utils/notifications'
import TimeService from '../services/timeService';
import { v4 as uuidv4 } from 'uuid';

export const useClockShift = (
  userId: string, 
  maxWeeklyHours: number, 
  selectedWeek?: Date,
  externalIsClockedIn?: boolean,
  setExternalIsClockedIn?: (value: boolean) => void
) => {
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [timer, setTimer] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [approvedHours, setApprovedHours] = useState(0);
  const [pendingHours, setPendingHours] = useState(0);
  const [loading, setLoading] = useState(false);
  const [clockInTime, setClockInTime] = useState<string | null>(null);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);

  // Use external isClockedIn state if provided, otherwise use internal state
  const [internalIsClockedIn, setInternalIsClockedIn] = useState(false);
  const isClockedIn = externalIsClockedIn ?? internalIsClockedIn;
  const setIsClockedIn = setExternalIsClockedIn ?? setInternalIsClockedIn;

  const [elapsedTime, setElapsedTime] = useState(0);


  const closeTimeHour = 11; // 11:00 AM 


  const clearTimer = () => {
    if (intervalId) clearInterval(intervalId);
    setIntervalId(null);
  };

const fetchUserEntries = useCallback(async (): Promise<TimeEntry[]> => {
  if (!userId) {
    console.warn('No userId provided to fetchUserEntries');
    return [];
  }
  try {
    const entries = await TimeService.fetchUserEntries(userId);
    return entries.filter(entry => {
    const isValid = entry.clockIn && entry.approvalStatus && entry.duration !== undefined;
    if (!isValid) {
      console.warn('Invalid entry:', entry);
    }
    return isValid;
  });
  } catch (error) {
    console.error('Error fetching entries:', error);
    return [];
  }
}, [userId]);


  const calculateWeeklyHours = (entries: TimeEntry[], weekDate: Date) => {
    // Debug: log week range and all entry dates
    console.log('--- Calculating weekly hours ---');
    console.log('Input entries count:', entries.length);
    
    // Calculate week boundaries in UTC
    const week = new Date(weekDate);
    const day = week.getUTCDay(); // 0 (Sun) - 6 (Sat)
    const startOfWeek = new Date(Date.UTC(
      week.getUTCFullYear(),
      week.getUTCMonth(),
      week.getUTCDate() - day,
      0, 0, 0, 0
    ));
    const endOfWeek = new Date(Date.UTC(
      week.getUTCFullYear(),
      week.getUTCMonth(),
      week.getUTCDate() - day + 6,
      23, 59, 59, 999
    ));

    console.log('Week start:', startOfWeek.toISOString(), 'Week end:', endOfWeek.toISOString());

    // Filter out invalid entries first
    const validEntries = entries.filter(entry => {
      const isValid = entry.clockIn && entry.approvalStatus && entry.duration !== undefined;
      if (!isValid) {
        console.log('Invalid entry:', entry);
      }
      return isValid;
    });
    console.log('Valid entries count:', validEntries.length);

    // Filter entries for the selected week
    const weekEntries = validEntries.filter(entry => {
      const entryDate = new Date(entry.clockIn);
      const inWeek = entryDate >= startOfWeek && entryDate <= endOfWeek;
      if (inWeek) {
        console.log('  INCLUDED in week:', entry.entryId, entry.clockIn, 'duration:', entry.duration, 'status:', entry.approvalStatus);
      }
      return inWeek;
    });
    console.log('Total entries in week:', weekEntries.length);

    // Calculate approved and pending hours (in hours, not seconds)
    const approvedHours = weekEntries
      .filter(entry => entry.approvalStatus === 'approved' && entry.duration)
      .reduce((total, entry) => {
        const hours = (entry.duration || 0) / 3600;
        console.log('Adding approved hours:', hours, 'from entry:', entry.entryId);
        return total + hours;
      }, 0);

    const pendingHours = weekEntries
      .filter(entry => entry.approvalStatus === 'pending' && entry.duration)
      .reduce((total, entry) => {
        const hours = (entry.duration || 0) / 3600;
        console.log('Adding pending hours:', hours, 'from entry:', entry.entryId);
        return total + hours;
      }, 0);

    const totalHours = approvedHours + pendingHours;

    console.log('Final calculations:');
    console.log('- Approved hours:', approvedHours);
    console.log('- Pending hours:', pendingHours);
    console.log('- Total hours:', totalHours);

    return {
      approved: approvedHours,
      pending: pendingHours,
      total: totalHours,
      weekStart: startOfWeek.toISOString(),
      weekEnd: endOfWeek.toISOString()
    };
  };

  const findActiveShift = (entries: TimeEntry[]) => {
    return entries.find(
      (e) => e.isClockedIn === 1 && (e.clockOut == null || e.clockOut === '')
    ) || null;
  };

  const refreshState = useCallback(async () => {
    if (!userId) return;
    try {
      const entries = await fetchUserEntries();
      setUserEntries(entries);
      const weekly = calculateWeeklyHours(entries, selectedWeek || new Date());
      setWeeklyHours(weekly.total);
      setApprovedHours(weekly.approved);
      setPendingHours(weekly.pending);
      const active = findActiveShift(entries);
      setCurrentShift(active);

      if (active) {
        setIsClockedIn(true);
        const clockIn = new Date(active.clockIn).getTime();
        const now = Date.now();
        setElapsedTime(Math.floor((now - clockIn) / 1000));
      } else {
        setIsClockedIn(false);
        setElapsedTime(0);
      }

      console.log('All entries:', entries);
      console.log('Active shift:', active);
    } catch (err) {
      console.error('Error refreshing state:', err);
    }
  }, [userId, selectedWeek, fetchUserEntries]);

  // Initialize state when component mounts and when selectedWeek changes
  useEffect(() => {
    loadInitialData();
  }, [userId, selectedWeek]);

  // Timer effect: update elapsedTime every second when clocked in
useEffect(() => {
  if (!currentShift) {
    setElapsedTime(0);
    return;
  }
  const clockIn = new Date(currentShift.clockIn).getTime();
  setElapsedTime(Math.floor((Date.now() - clockIn) / 1000)); 
  const interval = setInterval(() => {
    const now = Date.now();
    setElapsedTime(Math.floor((now - clockIn) / 1000)); 
  }, 1000);
  return () => clearInterval(interval);
}, [currentShift]); 


  const loadInitialData = async () => {
    if (!userId) {
      console.log('loadInitialData: No userId provided, cannot load data');
      return;
    }
    
    try {
      console.log(`loadInitialData: Loading data for user: ${userId}`);
      
      const entries = await fetchUserEntries();
      setUserEntries(entries);
      const weekly = calculateWeeklyHours(entries, selectedWeek || new Date());
      setWeeklyHours(weekly.total);
      setApprovedHours(weekly.approved);
      setPendingHours(weekly.pending);
      const active = findActiveShift(entries);
      setCurrentShift(active);
      setIsClockedIn(!!active);
      
      if (active) {
        const clockIn = new Date(active.clockIn).getTime();
        const now = Date.now();
        setElapsedTime(Math.floor((now - clockIn) / 1000));
      }

      console.log('All entries:', entries);
      console.log('Active shift:', active);
    } catch (err) {
      console.error('Error loading initial data:', err);
    }
  };

const clockIn = async () => {
  setLoading(true);
  try {
    if (!userId) {
      console.error('No userId available for clock in');
      return;
    }

    console.log('Attempting to clock in user:', userId);
    
    // Call service to handle API logic (UUID generation, etc.)
    const newEntry = await TimeService.clockIn(userId);
    const now = newEntry.clockIn;

    console.log('Clock in response:', newEntry);

    // Update local state immediately
    setCurrentShift(newEntry);
    setIsClockedIn(true);
    setClockInTime(now);
    setElapsedTime(0);
    
    // Start the timer
    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    setIntervalId(interval);
    
    // Refresh the state to get updated entries
    await refreshState();

    // Schedule notification 15 minutes before max time is reached
    const workedSecs = weeklyHours * 3600;
    const limitSecs = maxWeeklyHours * 3600;
    const secsUntilLimit = limitSecs - workedSecs;
    const notifyAt = new Date(Date.now() + (secsUntilLimit - 15 * 60) * 1000);

    try {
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
      console.error('Error scheduling notifications:', err);
    }
  } catch (error) {
    console.error('Error clocking in:', error);
    Alert.alert('Error', 'Failed to clock in. Please try again.');
  } finally {
    setLoading(false);
  }
};


const clockOut = async () => {
  if (!currentShift) {
    Alert.alert('Error', 'No active shift found');
    return;
  }

  setLoading(true);
  try {
    await cancelAllNotifications();

    // Call service to clock out (handles duration, time, etc.)
    const updatedEntry = await TimeService.clockOut(userId);

    console.log('Clock out successful - Updated entry:', updatedEntry);

    // Clear the timer first
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }

    // Update all state atomically
    setCurrentShift(null);
    setIsClockedIn(false);
    setElapsedTime(0);

    // Update user entries
    setUserEntries(prevEntries =>
      prevEntries.map(entry =>
        entry.entryId === currentShift.entryId ? updatedEntry : entry
      )
    );

    // Refresh state to ensure everything is in sync
    await refreshState();

    console.log('Clock out state updated:', {
      currentShift: null,
      isClockedIn: false,
      elapsedTime: 0
    });

  } catch (err: any) {
    console.error('Clock out error:', err);
    Alert.alert('Error', err.message || 'Clock-out failed.');
  } finally {
    setLoading(false);
  }
};


const clockOutWithDetails = async (taskIds: string[], description: string) => {
  if (!currentShift) {
    Alert.alert('Error', 'No active shift found');
    return;
  }

  if (!taskIds || taskIds.length === 0) {
    console.warn('User attempted to clock out without selecting tasks.');
    Alert.alert('Missing Tasks', 'Please select at least one task before clocking out.');
    return;
  }

  setLoading(true);
  try {
    await cancelAllNotifications();

    const now = new Date().toISOString();
    const clockInTime = new Date(currentShift.clockIn).getTime();
    const clockOutTime = new Date(now).getTime();
    const duration = Math.floor((clockOutTime - clockInTime) / 1000);

    console.log('Clocking out with:', {
      currentShift,
      description,
      duration,
      now
    });

    // Call time service to update entry
    const updatedEntry = await TimeService.updateEntry(currentShift.entryId, {
      clockOut: now,
      duration,
      hours_worked: duration / 3600,
      description,
      isClockedIn: 0,
      updatedAt: now,
    });

    // Store performed tasks in a separate table
    await TimeService.savePerformedTasks(currentShift.entryId, taskIds);

    // Clear the timer
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
    // Update all state atomically
    setCurrentShift(null);
    setIsClockedIn(false);
    setElapsedTime(0);

    const updatedEntries = userEntries.map(entry =>
      entry.entryId === currentShift.entryId ? updatedEntry : entry
    );
    setUserEntries(updatedEntries);

    // Recalculate weekly hours
    const { total, approved, pending } = calculateWeeklyHours(updatedEntries, selectedWeek || new Date());
    setWeeklyHours(total);
    setApprovedHours(approved);
    setPendingHours(pending);

    await refreshState();

    return updatedEntry;
  } catch (err: any) {
    console.error('Clock out error:', err);
    Alert.alert('Error', err.message || 'Clock-out failed.');
    throw err;
  } finally {
    setLoading(false);
  }
};



  

  return {
    isClockedIn,
    currentShift,
    timer: elapsedTime,
    weeklyHours,
    approvedHours,
    pendingHours,
    loading,
    clockInTime,
    clockIn,
    clockOut,
    clockOutWithDetails,
    refreshState
  };
};