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
 
  router.post('/log', (req, res) => {
    const { userId, type, timestamp, duration, taskId, description, clockIn, clockOut } = req.body;
  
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
        taskId: taskId || null,  
        description: description || ''  
      };
  
      entries.push(newShift);
      saveEntries(entries);
  
      return res.status(201).json({ message: 'Entry saved', entry: newShift });
    } 
    else if (type === 'clock-out') {
      const openShift = [...entries].reverse().find(
        e => e.userId === userId && e.type === 'clock-in' && e.clockOut === null
      );
  
      if (!openShift) {
        return res.status(404).json({ error: 'No active shift found to clock out' });
      }
  
      openShift.clockOut = timestamp;
      openShift.duration = duration;
  
      saveEntries(entries);
      return res.status(200).json({ 
        message: 'Clock-out saved', 
        entry: openShift
      });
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


router.get('/entries', (req, res) => {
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