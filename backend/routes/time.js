const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, '../time-log.json');

router.get('/', (req, res) => {
    res.json({
      message: 'Time route is active.',
      tip: 'Use /time/log to log time and /time/entries to view all logs.',
    });
  });

//read write from file
const loadEntries = () => {
    if (fs.existsSync(logFile)) {
      return JSON.parse(fs.readFileSync(logFile));
    }
    return [];
  };
  
  const saveEntries = (entries) => {
    fs.writeFileSync(logFile, JSON.stringify(entries, null, 2));
  };

  router.get('/entries/user/:userId', (req, res) => {
    const userId = req.params.userId; // keep it as a string!
    const entries = loadEntries();
    const userEntries = entries.filter(entry => entry.userId === userId);
    return res.json({ entries: userEntries });
  });

  
 //Time entries POST route
  router.post('/createtime', (req, res) => {
    console.log('Received request to create time entry');

    const { userId, clockInTime, isClockedIn, clockOutTime, hours_worked} = req.body;
  
    const entries = loadEntries();

    if (!userId || !clockInTime) {
      return res.status(400).json({ error: 'Missing required time fields' });
    }

    const newShift = {
      shiftId: uuidv4(),
      userId: userId,
      clockIn: clockInTime,
      isClockedIn: isClockedIn,
      clockOut: (clockOutTime == null)? null : clockOutTime,
      hours_worked: (hours_worked == null)? null : hours_worked,
    };

    entries.push(newShift);
    saveEntries(entries);
  
    return res.status(201).json({ message: 'Entry saved', entry: newShift });
  });

  router.get('/get_one_time', (req, res) => {
    const { shiftId, userId} = req.query

    if(!userId || !shiftId) {
      return res.status(400).json({ error: 'Missing required get fields' });
    }
    else if (type === 'manual-entry') {
      // Handle manual entry
      if (!clockIn || !clockOut || !duration) {
        return res.status(400).json({ error: 'Manual entries require clockIn, clockOut, and duration' });
      }
  
      const newManualEntry = {
        shiftId: uuidv4(),
        userId,
        type: 'manual-entry',
        timestamp,
        clockIn,
        clockOut,
        duration,
        taskId: taskId || null,
        description: description || ''
      };
  
      entries.push(newManualEntry);
      saveEntries(entries);
  
      return res.status(201).json({ message: 'Manual entry saved', entry: newManualEntry });
    }
  
   
    return res.status(400).json({ error: 'Invalid type' });
  });

  
    /**
     * const entries = loadEntries();
    const timeEntry = [...entries].reverse().find(
      e => e.userId === userId && e.shiftId === shiftId
    );

    return res.json({ timeEntry });
     */
   
   
    

  router.put('/updatetime', (req, res) => {
    const { shiftId, userId, clockInTime, isClockedIn, clockOutTime, hours_worked} = req.body;

   if (!shiftId) {
      return res.status(400).json({ error: 'Missing shift id for update' });
    }

    const entries = loadEntries();
    const timeEntry = [...entries].reverse().find(
      e => e.userId === userId && e.shiftId === shiftId
    );

    console.log("Looking for shiftId:", shiftId, "userId:", userId);
    console.log("Entries:", entries.map(e => ({ userId: e.userId, shiftId: e.shiftId })));

    if (!timeEntry) {
      return res.status(404).json({ error: 'No shift found for update' });
    }
 
    if (clockInTime != null) timeEntry.clockIn = clockInTime;
    if (isClockedIn != null) timeEntry.isClockedIn = isClockedIn;
    if (clockOutTime != null) timeEntry.clockOut = clockOutTime;
    if (hours_worked != null) timeEntry.hoursWorked = hours_worked;

    saveEntries(entries);
    return res.status(200).json({ message: 'Clock-out saved', shift: timeEntry });
  });


  router.delete('/delete_time', (req, res) => {
    const { shiftId, userId } = req.query;

    if (!shiftId || !userId) {
        return res.status(400).json({ error: 'Missing shift id or user id for deletion' });
    }

    const entries = loadEntries();
    const entryIndex = entries.findIndex(e => e.userId === userId && e.shiftId === shiftId);

    if (entryIndex === -1) {
        return res.status(404).json({ error: 'No shift found for deletion' });
    }

    const deletedEntry = entries.splice(entryIndex, 1)[0];
    saveEntries(entries);

    return res.status(200).json({ message: 'Time entry deleted', deletedEntry });
});
    



//time track entries route
router.get('/gettime', (req, res) => {
    const entries = loadEntries();
    return res.json({ entries });
  });

  router.get('/entries/user/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    const entries = loadEntries();
    const userEntries = entries.filter(entry => entry.userId === userId);
    return res.json({ entries: userEntries });
  });

router.get('/101', (req, res) => {
    res.send('this is time 101 route');// this gets executed when user visit http://localhost:3000/time/101
});

router.get('/102', (req, res) => {
    res.send('this is time 102 route');// this gets executed when user visit http://localhost:3000/time/102
});


module.exports = router;