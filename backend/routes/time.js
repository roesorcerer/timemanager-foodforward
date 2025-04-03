// routes/time.js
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


//Time entries POST route
  router.post('/create_time', (req, res) => {
    const { _userId, _clockInTime, _isClockedIn, _clockOutTime, _hours_worked} = req.body;
  
    const entries = loadEntries();

    if (!userId || !_clockInTime) {
      return res.status(400).json({ error: 'Missing required time fields' });
    }

    const newShift = {
      shiftId: uuidv4(),
      userId: _userId,
      clockIn: _clockInTime,
      isClockedIn: _isClockedIn,
      clockOut: (_clockOutTime == null)? null : _clockOutTime,
      hours_worked: (_hours_worked == null)? null : _hours_worked,
    };

    entries.push(newShift);
    saveEntries(entries);
  
    return res.status(201).json({ message: 'Entry saved', entry: newShift });
  });

  router.get('/get_time', (req, res) => {
    const { _shiftId, _userId} = req.query

    if(!_userId || !_shiftId) {
      return res.status(400).json({ error: 'Missing required get fields' });
    }

    const entries = loadEntries();
    const timeEntry = [...entries].reverse().find(
      e => e.userId === _userId && e.shiftId === _shiftId
    );

    return res.json({ timeEntry });

  });

  router.update('/update_time', (req, res) => {
    const { _shiftId, _userId, _clockInTime, _isClockedIn, _clockOutTime, _hours_worked} = req.body;

   if (!_shiftId) {
      return res.status(400).json({ error: 'Missing shift id for update' });
    }

    const entries = loadEntries();
    const timeEntry = [...entries].reverse().find(
      e => e.userId === _userId && e.shiftId === _shiftId
    );

    if (!timeEntry) {
      return res.status(404).json({ error: 'No shift found for update' });
    }
 
    if (_clockInTime != null) timeEntry.clockIn = _clockInTime;
    if (_isClockedIn != null) timeEntry.isClockedIn = _isClockedIn;
    if (_clockOutTime != null) timeEntry.clockOut = _clockOutTime;
    if (_hours_worked != null) timeEntry.hoursWorked = _hours_worked;

    saveEntries(entries);
    return res.status(200).json({ message: 'Clock-out saved', shift: openShift });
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
router.get('/get_time', (req, res) => {
    const entries = loadEntries();
    return res.json({ entries });
  });



router.get('/101', (req, res) => {
    res.send('this is time 101 route');// this gets executed when user visit http://localhost:3000/time/101
});

router.get('/102', (req, res) => {
    res.send('this is time 102 route');// this gets executed when user visit http://localhost:3000/time/102
});

// export the router module so that server.js file can use it
module.exports = router;