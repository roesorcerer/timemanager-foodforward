import { useState, useEffect, useCallback } from 'react';
import { API_URL } from '../config/env';
import { TimeEntry } from '../models/TimeEntry';
import TimeEntryService from '../services/taskService';
import Constants from 'expo-constants';
import { Platform } from 'react-native';


// Check if we're running in Expo Go
const isExpoGo = __DEV__ && Constants.executionEnvironment === 'storeClient';

/**
 * Fetch all Time Entries.
 */
export const useTimeEntryList = () => {
  const [time_entries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTimeEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('[useTimeEntryList] Fetching time entries from:', `${API_URL}/api/time/entries`);
      const res = await fetch(`${API_URL}/api/time/entries`);
      console.log('[useTimeEntryList] Response status:', res.status);
      if (!res.ok) {
        const errorText = await res.text();
        console.error('[useTimeEntryList] Error response:', errorText);
        throw new Error(`Failed to fetch time entries: ${res.status} ${errorText}`);
      }
      const data = await res.json();
      console.log('[useTimeEntryList] Response data:', data);
      if (!data || !Array.isArray(data)) {
        console.error('[useTimeEntryList] Invalid response format:', data);
        throw new Error('Invalid response format from server');
      }
setTimeEntries(data);
    } catch (err: any) {
      console.error('[useTimeEntryList] Error fetching tasks:', err);
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimeEntries();
  }, []);

  return { time_entries, loading, error, refreshTimeEntries: fetchTimeEntries };
};



/**
 * Main time entries hook that combines all entry operations.
 */
export const useEntries = () => {
  const { time_entries, loading, error, refreshTimeEntries } = useTimeEntryList();

  return {
    time_entries,
    refreshTimeEntries,
  };
};