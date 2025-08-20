// Timer hook - handles elapsed time calculation for active shifts
// Separated from data fetching for better separation of responsibilities
import { useState, useEffect, useRef } from 'react';

interface UseTimerProps {
  isActive: boolean;
  startTime?: string; 
}

interface UseTimerReturn {
  elapsedSeconds: number; 
  formattedTime: string; 
  reset: () => void; 
}

// Custom hook for handling timer functionality
// Used by: UserHomeScreen to display elapsed time for active shifts
export const useTimer = ({ isActive, startTime }: UseTimerProps): UseTimerReturn => {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);

  // Calculate initial elapsed time when startTime changes
  useEffect(() => {
    if (isActive && startTime) {
      const startTimestamp = new Date(startTime).getTime();
      const currentElapsed = Math.floor((Date.now() - startTimestamp) / 1000);
      setElapsedSeconds(Math.max(0, currentElapsed)); 
    } else {
      setElapsedSeconds(0);
    }
  }, [isActive, startTime]);

  // Start/stop interval based on isActive state
  useEffect(() => {
    if (isActive && startTime) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // Start new interval to update every second
      intervalRef.current = setInterval(() => {
        const startTimestamp = new Date(startTime).getTime();
        const currentElapsed = Math.floor((Date.now() - startTimestamp) / 1000);
        setElapsedSeconds(Math.max(0, currentElapsed));
      }, 1000) as unknown as number;
    } else {
      // Stop timer when not active
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // Cleanup interval on unmount or dependency change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, startTime]);

  // Function to reset timer to zero
  const reset = () => {
    setElapsedSeconds(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Format seconds into HH:MM:SS string
  const formattedTime = formatSeconds(elapsedSeconds);

  return {
    elapsedSeconds,
    formattedTime,
    reset,
  };
};

// Utility function to format seconds into HH:MM:SS
// Used by: useTimer hook to provide formatted time display
const formatSeconds = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [
    hours.toString().padStart(2, '0'),
    minutes.toString().padStart(2, '0'),
    remainingSeconds.toString().padStart(2, '0'),
  ].join(':');
};
