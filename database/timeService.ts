import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { TimeEntry } from '@/constants/types/TimeEntry';
import { uuid } from 'expo-modules-core';

const e_id = "employee123" // get this elsewhere


// Add new time entry
// Prolly need some null/empty string checks
export const clockIn = async (_clockInTime: string) => {

  let entryID = '';

  if (!_clockInTime ) {
    console.log("missing clock-in time to clock-in");
  }

  await fetch('http://localhost:3000/time/post_time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 123, 
          clockIn: _clockInTime,
        }),
      }).then(res => res.json()).then(data => {
        entryID = data.id
      }).catch(console.error);


    return entryID;
};

export const clockOut = async(entryId: string, clockOutTime: string, clockInTime: Date) => {

  const differenceInMs = (new Date(clockOutTime).getTime()) 
                       - (new Date(clockInTime).getTime()); // Difference in milliseconds
  const hoursWorked = differenceInMs / (1000 * 60 * 60); // Convert to hours



  await fetch('http://localhost:3000/time/update_time', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      _shiftId: entryId,
      userId: e_id, 
      _clockOutTime: clockOutTime,
      _isClockedIn: false,
      _hours_worked: hoursWorked
    }),
  }).then(res => res.json()).then(data => {

  }).catch(console.error);



  
};

// Update clock-out time for an entry
// This logic is straight from chatGPT and needs to be updated 
export const updateTimeEntry = async (id: string, _isClockedIn: boolean, _clockOut: string, _taskId: string) => {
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
