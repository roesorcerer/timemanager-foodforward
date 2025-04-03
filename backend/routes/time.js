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
  router.post('/log', (req, res) => {
    const { userId, type, timestamp, duration } = req.body;
  
    if (!userId || !type || !timestamp) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
  
    const entries = loadEntries();

    if (type === 'clock-in') {
        const newShift = {
          shiftId: uuidv4(),
          userId,
          type: 'clock-in',
          timestamp,
          clockIn: timestamp,
          clockOut: null,
          duration: null,
        };

    entries.push(newShift);
    saveEntries(entries);
  
    return res.status(201).json({ message: 'Entry saved', entry: newShift });
  }
  if (type === 'clock-out') {
    const openShift = [...entries].reverse().find(
      e => e.userId === userId && e.clockOut === null
    );

    if (!openShift) {
      return res.status(404).json({ error: 'No active shift found to clock out' });
    }

    openShift.type = 'clock-out'; 
    openShift.clockOut = timestamp;
    openShift.duration = duration;

    saveEntries(entries);
    return res.status(200).json({ message: 'Clock-out saved', shift: openShift });
  }

  return res.status(400).json({ error: 'Invalid type' });
});

//time track entries route
router.get('/entries', (req, res) => {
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