import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { TimeEntry } from '../models/TimeEntry';
import TimeService from '../services/timeService';
import { useHeaderUser } from './HeaderUserContext';


interface TimeManagementContextType {
  userEntries: TimeEntry[];
  currentShift: TimeEntry | null;
  isClockedIn: boolean;
  loading: boolean;
  error: string | null;
  weeklyShifts: TimeEntry[];
  weekRangeLabel: string;
  elapsedTime: number;
  clockInTime: string | null;

  refreshAll: () => Promise<void>;
  fetchWeeklyData: () => Promise<void>;
  clockIn: () => Promise<void>;
  clockOutWithDetails: (taskIds: string[], description: string) => Promise<void>;
  createManualEntry: (entry: Omit<TimeEntry, 'entryId'>) => Promise<TimeEntry>;
}

const TimeManagementContext = createContext<TimeManagementContextType>({
  userEntries: [],
  currentShift: null,
  isClockedIn: false,
  loading: false,
  error: null,
  weeklyShifts: [],
  weekRangeLabel: '',
  elapsedTime: 0,
  clockInTime: null,
  refreshAll: async () => {},
  fetchWeeklyData: async () => {},
  clockIn: async () => {},
  clockOutWithDetails: async () => {},
  createManualEntry: async () => { throw new Error('No Manual Entry Implementation'); }
});

export const useTimeManagementContext = () => useContext(TimeManagementContext);

const TimeManagementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useHeaderUser();
  const userId = user?.id || '';

	const [userEntries, setUserEntries] = useState<TimeEntry[]>([]);
  const [currentShift, setCurrentShift] = useState<TimeEntry | null>(null);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weeklyShifts, setWeeklyShifts] = useState<TimeEntry[]>([]);
  const [weekRangeLabel, setWeekRangeLabel] = useState<string>('');
  const [clockInTime, setClockInTime] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);


	const intervalRef = useRef<number | null>(null);

	const startTimer = (startTime: string) => {
  	// Clear any existing timer first
  	if (intervalRef.current) {
    	clearInterval(intervalRef.current);
  	}

  	setClockInTime(startTime);

  	const startTimestamp = new Date(startTime).getTime();
  	setElapsedTime(Math.floor((Date.now() - startTimestamp) / 1000));

  	intervalRef.current = setInterval(() => {
    setElapsedTime(Math.floor((Date.now() - startTimestamp) / 1000));
  	}, 1000) as unknown as number;
	};

	const stopTimer = () => {
  	if (intervalRef.current) {
    	clearInterval(intervalRef.current);
    	intervalRef.current = null;
  	}
  	setElapsedTime(0);
  	setClockInTime(null);
	};


  const fetchUserEntries = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching data for user:', userId);

      const entries = await TimeService.fetchUserEntries(userId);

      console.log(`Fetched ${entries.length} entries`);
      setUserEntries(entries);

      // Determine if currently clocked in
      const activeShift = entries.find(e => !e.clockOut);
      if (activeShift) {
        setCurrentShift(activeShift);
        setIsClockedIn(true);
        startTimer(activeShift.clockIn);
      } else {
        setCurrentShift(null);
        setIsClockedIn(false);
        stopTimer();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const fetchWeeklyData = useCallback(async () => {
    if (!userId) return;
    try {
      const { entries, weekLabel } = await TimeService.fetchWeeklyShifts(userId);
      setWeeklyShifts(entries);
      setWeekRangeLabel(weekLabel);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weekly shifts');
    }
  }, [userId]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchUserEntries(), fetchWeeklyData()]);
  }, [fetchUserEntries, fetchWeeklyData]);

  const clockIn = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const newEntry = await TimeService.clockIn(userId);
      setCurrentShift(newEntry);
      setIsClockedIn(true);
      startTimer(newEntry.clockIn);
      await refreshAll();
    } catch (err) {
      Alert.alert('Error', 'Failed to clock in');
    } finally {
      setLoading(false);
    }
  };

  const clockOutWithDetails = async (taskIds: string[], description: string) => {
		if (!currentShift || !userId) return;
    setLoading(true);
    try {
      const now = new Date().toISOString();
      const clockInTime = new Date(currentShift.clockIn).getTime();
      const clockOutTime = new Date(now).getTime();
      const duration = Math.floor((clockOutTime - clockInTime) / 1000);

      const updatedEntry = await TimeService.updateEntry(currentShift.entryId, {
        clockOut: now,
        duration,
        hours_worked: duration / 3600,
        description,
        isClockedIn: 0,
        updatedAt: now,
      });

      await TimeService.savePerformedTasks(currentShift.entryId, taskIds);

      stopTimer();
      setCurrentShift(null);
      setIsClockedIn(false);

      const updatedEntries = userEntries.map(entry =>
        entry.entryId === currentShift.entryId ? updatedEntry : entry
      );

      setUserEntries(entry =>
        entry.map(e => e.entryId === updatedEntry.entryId ? updatedEntry : e)
      );

      await refreshAll();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Clock out failed.');
    } finally {
      setLoading(false);
    }
  };

  const createManualEntry = async (entry: Omit<TimeEntry, 'entryId'>) => {
    try {
      setLoading(true);
      const createdEntry = await TimeService.createManualEntry(entry);
      await refreshAll();
      return createdEntry;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create manual entry');
      throw err;
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (userId) refreshAll();
    return () => stopTimer();
  }, [userId, refreshAll]);


  return (
    <TimeManagementContext.Provider
      value={{
        userEntries,
        currentShift,
        isClockedIn,
        loading,
        error,
        weeklyShifts,
        weekRangeLabel,
        elapsedTime,
        clockInTime,
        refreshAll,
        fetchWeeklyData,
        clockIn,
        clockOutWithDetails,
        createManualEntry
      }}
    >
      {children}
    </TimeManagementContext.Provider>
  );
};

export default TimeManagementProvider;
