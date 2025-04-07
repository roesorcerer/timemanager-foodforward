const e_id = "employee123" // get this elsewhere


// Add new time entry
// Prolly need some null/empty string checks
export const clockIn = async (clockInTime: string) => {

  let entryID = '';

  if (!clockInTime || clockInTime.trim() === '') {
    console.log("missing clock-in time to clock-in");
  }

  await fetch('http://localhost:3000/time/createtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: e_id, 
          clockInTime: clockInTime,
          isClockedIn: true,
          clockOutTime: null,
          hours_worked: null
        }),
      }).then(res => res.json()).then(data => {
        console.log('Received from server:', data);
        if (data?.entry?.shiftId) {
          entryID = data.entry.shiftId;
        } else {
          console.error('No shiftId returned from server', data);
        }
      }).catch(console.error);


    return entryID;
};

export const clockOut = async(entryId: string, clockOutTime: string, duration: number) => {

  if (!clockOutTime || clockOutTime.trim() === '') {
    console.log("missing clock out time to update");
  }
  if (!entryId || entryId.trim() === '') {
    console.log("missing entry id to update");
  }
  if(duration < 0 ) {
    console.log("bad duration: value is less than 0")
  }

  // duration is in seconds - so seconds to hours
  let duration_hours = duration/60/60;


  await fetch('http://localhost:3000/time/updatetime', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      shiftId: entryId,
      userId: e_id, 
      clockInTime: null,
      isClockedIn: false,
      clockOutTime: clockOutTime,
      hours_worked: duration_hours,

    }),
  }).then(res => res.json()).then(data => {

  }).catch(console.error);

};

export const manualEntry = async(clockInTime: Date, clockOutTime: Date, selectedDate: Date) => {

  if (!clockOutTime) {
    console.log("missing clock in time to update");
  }
  if (!clockInTime) {
    console.log("missing clock in time to update");
  }
  if (!selectedDate) {
    console.log("missing selected date");
  }

  let duration = clockOutTime.getTime() - clockInTime.getTime();
  const duration_hours = Math.floor(duration / 3600000);

  clockInTime.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
  clockOutTime.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());

  await fetch('http://localhost:3000/time/createtime', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: e_id, 
      clockInTime: formatDate(clockInTime),
      isClockedIn: false,
      clockOutTime: formatDate(clockOutTime),
      hours_worked: duration_hours
    }),
  }).then(res => res.json()).then(data => {
    console.log('Received from server:', data);
    if (data?.entry?.shiftId) {

    } else {
      console.error('No shiftId returned from server', data);
    }
  }).catch(console.error);


}




 // Format date for clock-in timestamp
 const formatDate = (date: Date) => {
  return date.toLocaleString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};


// Update clock-out time for an entry
// This logic is straight from chatGPT and needs to be updated 
/**
 * 
 * export const updateTimeEntry = async (id: string, _isClockedIn: boolean, _clockOut: string, _taskId: string) => {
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
 * 
 * 
 */

