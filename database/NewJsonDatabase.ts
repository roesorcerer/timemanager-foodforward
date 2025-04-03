import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { TimeEntry } from '@/constants/types/TimeEntry';

const isWeb = Platform.OS === 'web';

// For Mobile (Expo File System)
const readDatabaseMobile = async (): Promise<TimeEntry[]> => {
  try {
    const fileExists = await FileSystem.getInfoAsync(FileSystem.documentDirectory + 'time_entries.json');
    if (!fileExists.exists) return [];

    const jsonData = await FileSystem.readAsStringAsync(FileSystem.documentDirectory + 'time_entries.json');
    return JSON.parse(jsonData);
  } catch (error) {
    console.error('Error reading JSON file:', error);
    return [];
  }
};

const writeDatabaseMobile = async (entries: TimeEntry[]) => {
  try {
    await FileSystem.writeAsStringAsync(FileSystem.documentDirectory + 'time_entries.json', JSON.stringify(entries));
  } catch (error) {
    console.error('Error writing JSON file:', error);
  }
};

// For Web (IndexedDB)
const readDatabaseWeb = (): Promise<TimeEntry[]> => {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open('TimeEntriesDB', 1);

    request.onerror = (event: Event) => {
      console.error('Error opening IndexedDB:', event);
      reject('Error opening IndexedDB');
    };

    request.onsuccess = (event: Event) => {
      const db = (event.target as IDBRequest).result;
      const transaction = db.transaction(['time_entries'], 'readonly');
      const objectStore = transaction.objectStore('time_entries');
      const getRequest = objectStore.getAll();

      getRequest.onerror = (event: Event) => {
        console.error('Error reading from IndexedDB:', event);
        reject('Error reading from IndexedDB');
      };

      getRequest.onsuccess = (event: Event) => {
        resolve((event.target as IDBRequest).result);
      };
    };
  });
};

const writeDatabaseWeb = (entries: TimeEntry[]) => {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open('TimeEntriesDB', 1);

    request.onerror = (event) => {
      console.error('Error opening IndexedDB:', event);
      reject('Error opening IndexedDB');
    };

    request.onsuccess = (event: Event) => {
      const db = (event.target as IDBRequest).result;
      const transaction = db.transaction(['time_entries'], 'readwrite');
      const objectStore = transaction.objectStore('time_entries');

      entries.forEach((entry) => {
        objectStore.put(entry);
      });

      transaction.oncomplete = () => resolve('Database updated successfully!');
      transaction.onerror = (event: Event) => reject('Error writing to IndexedDB');
    };
  });
};

// Initialize IndexedDB
const initIndexedDB = () => {
  const request = window.indexedDB.open('TimeEntriesDB', 1);

  request.onerror = (event) => {
    console.error('Error opening IndexedDB:', event);
  };

  request.onsuccess = (event) => {
    const db = (event.target as IDBRequest).result;
    if (db.objectStoreNames.contains('time_entries')) return;

    const objectStore = db.createObjectStore('time_entries', { keyPath: 'id' });
    objectStore.createIndex('employeeId', 'employeeId', { unique: false });
  };
};

// Initialize IndexedDB (run once when the app starts on the web)
if (isWeb) initIndexedDB();

export const readDatabase = isWeb ? readDatabaseWeb : readDatabaseMobile;
export const writeDatabase = isWeb ? writeDatabaseWeb : writeDatabaseMobile;

// Add new time entry
// Prolly need some null/empty string checks
export const addTimeEntry = async (newEntry: TimeEntry) => {
    const entries = await readDatabase();

    entries.push(newEntry);
    await writeDatabase(entries);
    return newEntry;
};

// Update clock-out time for an entry
// This logic is straight from chatGPT and needs to be updated 
export const updateClockOut = async (id: string, _isClockedIn: boolean, _clockOut: string, _taskId: string) => {
    let entries = await readDatabase();
    entries = entries.map(entry => 
    entry.id === id ? { ...entry, isClockedIn: _isClockedIn, clockout: _clockOut, taskId: _taskId } : entry
    );
    await writeDatabase(entries);
};

// Delete an entry
export const deleteEntry = async (id: string) => {
    let entries = await readDatabase();
    entries = entries.filter(entry => entry.id !== id);
    await writeDatabase(entries);
};
