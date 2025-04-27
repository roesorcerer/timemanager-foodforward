const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, '../time-log.json');

const db = require('../db'); // import from json to db

router.get('/', (req, res) => {
    res.json({
      message: 'Time route is active.',
      tip: 'Use /time/createtime to log time and /time/gettime to view all logs.',
    });
});

// Read write from file - improved error handling with recovery
const loadEntries = () => {
    try {
        if (fs.existsSync(logFile)) {
            const content = fs.readFileSync(logFile, 'utf8');
            // Handle empty file case
            if (!content || content.trim() === '') {
                fs.writeFileSync(logFile, JSON.stringify([]));
                return [];
            }
            return JSON.parse(content);
        }
        // If file doesn't exist, create a new one with empty array
        fs.writeFileSync(logFile, JSON.stringify([]));
        return [];
    } catch (error) {
        console.error('Error loading time entries:', error);
        // Create backup of problematic file if it exists
        if (fs.existsSync(logFile)) {
            const backupFile = `${logFile}.backup-${Date.now()}`;
            try {
                fs.copyFileSync(logFile, backupFile);
                console.log(`Created backup of problematic file: ${backupFile}`);
            } catch (backupError) {
                console.error('Failed to create backup:', backupError);
            }
            // Reset the file with empty array
            fs.writeFileSync(logFile, JSON.stringify([]));
        }
        return [];
    }
};
  
const saveEntries = (entries) => {
    try {
        // Ensure entries is always an array
        const dataToSave = Array.isArray(entries) ? entries : [];
        fs.writeFileSync(logFile, JSON.stringify(dataToSave, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving time entries:', error);
        return false;
    }
};

  // Get all entries for all users (Admin View)
  router.get('/entries', (req, res) => {
    const status = req.query.status || 'pending';
    const sql = `
      SELECT 
        t.id,
        t.userId,
        COALESCE(u.name, 'Unknown Employee') as userName,
        t.clockIn,
        t.clockOut,
        COALESCE(t.isClockedIn, 0) as isClockedIn,
        t.duration,
        COALESCE(t.hours_worked, 0) as hours_worked,
        t.taskId,
        COALESCE(t.description, '') as description,
        COALESCE(t.approvalStatus, 'pending') as approvalStatus,
        COALESCE(t.createdAt, CURRENT_TIMESTAMP) as createdAt,
        COALESCE(t.updatedAt, CURRENT_TIMESTAMP) as updatedAt
      FROM time_entries t
      LEFT JOIN users u ON t.userId = u.id
      WHERE t.approvalStatus = ?
      ORDER BY t.createdAt DESC
    `;
  
    db.all(sql, [status], (err, rows) => {
      if (err) {
        console.error('Error fetching time entries:', err);
        return res.status(500).json({ error: 'Server error retrieving time entries' });
      }
      // Ensure all entries have an approval status
      const entries = rows.map(row => ({
        ...row,
        approvalStatus: row.approvalStatus || 'pending'
      }));
      return res.json({ entries });
    });
  });
  


// Changing to SQLite instead of Json 
router.post('/createtime', (req, res) => {
  try {
    const { userId, clockInTime, isClockedIn, taskId, description } = req.body;
     
    if (!userId || !clockInTime) {
      return res.status(400).json({ error: 'Missing required fields (userId or clockInTime)' });
    }
    
    const insertSql = `
      INSERT INTO time_entries (
        userId,
        clockIn,
        isClockedIn,
        taskId,
        description,
        approvalStatus,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const now = new Date().toISOString();
    
    db.run(
      insertSql,
      [
        userId,
        clockInTime,
        1, // isClockedIn true
        taskId || null,
        description || null,
        'pending',  // Set initial approvalStatus as pending
        now,
        now
      ],
      function (err) {
        if (err) {
          console.error('Failed to insert time entry:', err);
          return res.status(500).json({ error: 'Failed to insert time entry' });
        }
        
        // Return the created entry
        db.get(
          'SELECT t.*, u.name as userName FROM time_entries t LEFT JOIN users u ON t.userId = u.id WHERE t.id = ?',
          [this.lastID],
          (err, row) => {
            if (err) {
              console.error('Failed to retrieve created entry:', err);
              return res.status(500).json({ error: 'Entry created but failed to retrieve' });
            }
            res.status(201).json({ message: 'Entry saved', entry: row });
          }
        );
      }
    );
  } catch (error) {
    console.error('Error creating time entry:', error);
    return res.status(500).json({ error: 'Server error creating time entry' });
  }
});


// Get a specific time entry
router.get('/get_one_time', (req, res) => {
    const { shiftId, userId } = req.query;

    if (!userId || !shiftId) {
        return res.status(400).json({ error: 'Missing required get fields (userId or shiftId)' });
    }
    
    try {
        const entries = loadEntries();
        const timeEntry = entries.find(e => 
            e.userId && e.userId.toString() === userId.toString() && 
            e.shiftId === shiftId
        );

        if (!timeEntry) {
            return res.status(404).json({ error: 'Time entry not found' });
        }

        return res.json({ timeEntry });
    } catch (error) {
        console.error('Error getting time entry:', error);
        return res.status(500).json({ error: 'Server error retrieving time entry' });
    }
});


// Converted to SQLite
router.post('/updatetime', (req, res) => {
  const { userId, clockOutTime, taskId, description } = req.body;

  if (!userId || !clockOutTime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const selectActiveSql = `
      SELECT * FROM time_entries
      WHERE userId = ? AND isClockedIn = 1
      ORDER BY createdAt DESC
      LIMIT 1
    `;

    db.get(selectActiveSql, [userId], (err, activeRow) => {
      if (err) {
        console.error('Error selecting active shift:', err);
        return res.status(500).json({ error: 'Failed to retrieve active shift' });
      }

      if (!activeRow) {
        return res.status(404).json({ error: 'No active shift found for update' });
      }

      const clockInMs = new Date(activeRow.clockIn).getTime();
      const clockOutMs = new Date(clockOutTime).getTime();
      const duration = Math.floor((clockOutMs - clockInMs) / (1000 * 60)); // Duration in minutes

      const updateSql = `
        UPDATE time_entries
        SET clockOut = ?,
            duration = ?,
            isClockedIn = 0,
            taskId = ?,
            description = ?,
            approvalStatus = 'pending',
            updatedAt = ?
        WHERE id = ?
      `;

      const now = new Date().toISOString();

      db.run(
        updateSql,
        [clockOutTime, duration, taskId || null, description || null, now, activeRow.id],
        function (err) {
          if (err) {
            console.error('Failed to update time entry:', err);
            return res.status(500).json({ error: 'Failed to update time entry' });
          }

          // Return the updated entry with user name
          db.get(
            `SELECT t.*, u.name as userName 
             FROM time_entries t 
             LEFT JOIN users u ON t.userId = u.id 
             WHERE t.id = ?`,
            [activeRow.id],
            (err, row) => {
              if (err) {
                console.error('Failed to retrieve updated entry:', err);
                return res.status(500).json({ error: 'Update succeeded but failed to retrieve entry' });
              }
              return res.json({ message: 'Clock-out successful', shift: row });
            }
          );
        }
      );
    });
  } catch (error) {
    console.error('Error updating time entry:', error);
    return res.status(500).json({ error: 'Server error updating time entry' });
  }
});

// Admin approves or rejects a shift
router.post('/approve-shift', (req, res) => {
  const { shiftId, approvalStatus } = req.body;

  if (!shiftId || !['approved', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ error: 'Missing or invalid shiftId/approvalStatus' });
  }

  const updateSql = `
    UPDATE time_entries
    SET approvalStatus = ?, updatedAt = ?
    WHERE id = ?
  `;

  const now = new Date().toISOString();

  db.run(updateSql, [approvalStatus, now, shiftId], function (err) {
    if (err) {
      console.error('Failed to update shift approval status:', err);
      return res.status(500).json({ error: 'Failed to update shift status' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'No shift found with that ID' });
    }

    return res.json({ message: `Shift ${approvalStatus}`, shiftId });
  });
});  

// Delete a time entry
router.delete('/delete_time', (req, res) => {
    const { shiftId, userId } = req.query;

    if (!shiftId || !userId) {
        return res.status(400).json({ error: 'Missing shift id or user id for deletion' });
    }

    try {
        const entries = loadEntries();
        const entryIndex = entries.findIndex(e => 
            e.userId && e.userId.toString() === userId.toString() && 
            e.shiftId === shiftId
        );

        if (entryIndex === -1) {
            return res.status(404).json({ error: 'No shift found for deletion' });
        }

        const deletedEntry = entries.splice(entryIndex, 1)[0];
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save after deletion' });
        }

        return res.status(200).json({ message: 'Time entry deleted', deletedEntry });
    } catch (error) {
        console.error('Error deleting time entry:', error);
        return res.status(500).json({ error: 'Server error deleting time entry' });
    }
});
  
// Get all time entries
router.get('/gettime', (req, res) => {
    try {
        const entries = loadEntries();
        return res.json({ entries });
    } catch (error) {
        console.error('Error getting all time entries:', error);
        return res.status(500).json({ error: 'Server error retrieving time entries' });
    }
});

// Get all entries for a specific user
router.get('/entries/user/:userId', (req, res) => {
    const userId = req.params.userId;
    const selectSql = `SELECT * FROM time_entries WHERE userId = ?`;
    
    db.all(selectSql, [userId], (err, rows) => {
      if (err) {
        console.error('Error fetching user time entries:', err);
        return res.status(500).json({ error: 'Server error retrieving user entries' });
      }
      return res.json({ entries: rows });
    });
  });




// Add a route to force reset a user's clocked-in status (admin function for stuck shifts)
router.post('/reset-user-shift', (req, res) => {
    const { userId } = req.body;
    
    if (!userId) {
        return res.status(400).json({ error: 'Missing required userId field' });
    }
    
    try {
        const entries = loadEntries();
        let resetCount = 0;
        
        // Find all active shifts for this user and set them to clocked out
        entries.forEach(entry => {
            if (entry.userId && 
                entry.userId.toString() === userId.toString() && 
                entry.isClockedIn === true && 
                !entry.clockOut) {
                
                // Close the shift
                entry.isClockedIn = false;
                entry.clockOut = new Date().toISOString();
                const clockInTime = new Date(entry.clockIn).getTime();
                const clockOutTime = new Date(entry.clockOut).getTime();
                entry.duration = Math.floor((clockOutTime - clockInTime) / 1000);
                entry.lastModified = new Date().toISOString();
                entry.adminReset = true; // Mark as admin reset
                
                resetCount++;
            }
        });
        
        if (resetCount === 0) {
            return res.status(200).json({ message: 'No active shifts found for this user' });
        }
        
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save updated entries' });
        }
        
        return res.status(200).json({ 
            message: `Reset ${resetCount} active shifts for user`, 
            count: resetCount 
        });
    } catch (error) {
        console.error('Error resetting user shifts:', error);
        return res.status(500).json({ error: 'Server error resetting user shifts' });
    }
});

// Add a manual entry route
router.post('/manual-entry', (req, res) => {
    const { userId, clockIn, clockOut, description } = req.body;
    
    if (!userId || !clockIn || !clockOut) {
        return res.status(400).json({ error: 'Missing required fields (userId, clockIn, clockOut)' });
    }
    
    try {
        // Validate dates
        const clockInDate = new Date(clockIn);
        const clockOutDate = new Date(clockOut);
        
        if (isNaN(clockInDate.getTime()) || isNaN(clockOutDate.getTime())) {
            return res.status(400).json({ error: 'Invalid date format' });
        }
        
        if (clockOutDate <= clockInDate) {
            return res.status(400).json({ error: 'Clock out time must be after clock in time' });
        }
        
        // Calculate duration in seconds
        const durationMs = clockOutDate.getTime() - clockInDate.getTime();
        const durationSeconds = Math.floor(durationMs / 1000);
        
        const entries = loadEntries();
        
        const newEntry = {
            shiftId: uuidv4(),
            userId: userId,
            clockIn: clockIn,
            clockOut: clockOut,
            isClockedIn: false, // Manual entries are always completed shifts
            duration: durationSeconds,
            description: description || 'Manual entry',
            type: 'manual',
            timestamp: new Date().toISOString()
        };
        
        entries.push(newEntry);
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save manual entry' });
        }
        
        return res.status(201).json({ message: 'Manual entry saved', entry: newEntry });
    } catch (error) {
        console.error('Error creating manual entry:', error);
        return res.status(500).json({ error: 'Server error creating manual entry' });
    }
});
        clockInTime,
        1, // isClockedIn true
        taskId || null,
        description || null,
        'pending',  // Set initial approvalStatus as pending
        now,
        now
      ],
      function (err) {
        if (err) {
          console.error('Failed to insert time entry:', err);
          return res.status(500).json({ error: 'Failed to insert time entry' });
        }
        
        // Return the created entry
        db.get(
          'SELECT t.*, u.name as userName FROM time_entries t LEFT JOIN users u ON t.userId = u.id WHERE t.id = ?',
          [this.lastID],
          (err, row) => {
            if (err) {
              console.error('Failed to retrieve created entry:', err);
              return res.status(500).json({ error: 'Entry created but failed to retrieve' });
            }
            res.status(201).json({ message: 'Entry saved', entry: row });
          }
        );
      }
    );
  } catch (error) {
    console.error('Error creating time entry:', error);
    return res.status(500).json({ error: 'Server error creating time entry' });
  }
});


// Get a specific time entry
router.get('/get_one_time', (req, res) => {
    const { shiftId, userId } = req.query;

    if (!userId || !shiftId) {
        return res.status(400).json({ error: 'Missing required get fields (userId or shiftId)' });
    }
    
    try {
        const entries = loadEntries();
        const timeEntry = entries.find(e => 
            e.userId && e.userId.toString() === userId.toString() && 
            e.shiftId === shiftId
        );

        if (!timeEntry) {
            return res.status(404).json({ error: 'Time entry not found' });
        }

        return res.json({ timeEntry });
    } catch (error) {
        console.error('Error getting time entry:', error);
        return res.status(500).json({ error: 'Server error retrieving time entry' });
    }
});


// Converted to SQLite
router.post('/updatetime', (req, res) => {
  const { userId, clockOutTime, taskId, description } = req.body;

  if (!userId || !clockOutTime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const selectActiveSql = `
      SELECT * FROM time_entries
      WHERE userId = ? AND isClockedIn = 1
      ORDER BY createdAt DESC
      LIMIT 1
    `;

    db.get(selectActiveSql, [userId], (err, activeRow) => {
      if (err) {
        console.error('Error selecting active shift:', err);
        return res.status(500).json({ error: 'Failed to retrieve active shift' });
      }

      if (!activeRow) {
        return res.status(404).json({ error: 'No active shift found for update' });
      }

      const clockInMs = new Date(activeRow.clockIn).getTime();
      const clockOutMs = new Date(clockOutTime).getTime();
      const duration = Math.floor((clockOutMs - clockInMs) / (1000 * 60)); // Duration in minutes

      const updateSql = `
        UPDATE time_entries
        SET clockOut = ?,
            duration = ?,
            isClockedIn = 0,
            taskId = ?,
            description = ?,
            approvalStatus = 'pending',
            updatedAt = ?
        WHERE id = ?
      `;

      const now = new Date().toISOString();

      db.run(
        updateSql,
        [clockOutTime, duration, taskId || null, description || null, now, activeRow.id],
        function (err) {
          if (err) {
            console.error('Failed to update time entry:', err);
            return res.status(500).json({ error: 'Failed to update time entry' });
          }

          // Return the updated entry with user name
          db.get(
            `SELECT t.*, u.name as userName 
             FROM time_entries t 
             LEFT JOIN users u ON t.userId = u.id 
             WHERE t.id = ?`,
            [activeRow.id],
            (err, row) => {
              if (err) {
                console.error('Failed to retrieve updated entry:', err);
                return res.status(500).json({ error: 'Update succeeded but failed to retrieve entry' });
              }
              return res.json({ message: 'Clock-out successful', shift: row });
            }
          );
        }
      );
    });
  } catch (error) {
    console.error('Error updating time entry:', error);
    return res.status(500).json({ error: 'Server error updating time entry' });
  }
});

// Admin approves or rejects a shift
router.post('/approve-shift', (req, res) => {
  const { shiftId, approvalStatus } = req.body;

  if (!shiftId || !['approved', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ error: 'Missing or invalid shiftId/approvalStatus' });
  }

  const updateSql = `
    UPDATE time_entries
    SET approvalStatus = ?, updatedAt = ?
    WHERE id = ?
  `;

  const now = new Date().toISOString();

  db.run(updateSql, [approvalStatus, now, shiftId], function (err) {
    if (err) {
      console.error('Failed to update shift approval status:', err);
      return res.status(500).json({ error: 'Failed to update shift status' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'No shift found with that ID' });
    }

    return res.json({ message: `Shift ${approvalStatus}`, shiftId });
  });
});  

// Delete a time entry
router.delete('/delete_time', (req, res) => {
    const { shiftId, userId } = req.query;

    if (!shiftId || !userId) {
        return res.status(400).json({ error: 'Missing shift id or user id for deletion' });
    }

    try {
        const entries = loadEntries();
        const entryIndex = entries.findIndex(e => 
            e.userId && e.userId.toString() === userId.toString() && 
            e.shiftId === shiftId
        );

        if (entryIndex === -1) {
            return res.status(404).json({ error: 'No shift found for deletion' });
        }

        const deletedEntry = entries.splice(entryIndex, 1)[0];
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save after deletion' });
        }

        return res.status(200).json({ message: 'Time entry deleted', deletedEntry });
    } catch (error) {
        console.error('Error deleting time entry:', error);
        return res.status(500).json({ error: 'Server error deleting time entry' });
    }
});
  
// Get all time entries
router.get('/gettime', (req, res) => {
    try {
        const entries = loadEntries();
        return res.json({ entries });
    } catch (error) {
        console.error('Error getting all time entries:', error);
        return res.status(500).json({ error: 'Server error retrieving time entries' });
    }
});

// Get all entries for a specific user
router.get('/entries/user/:userId', (req, res) => {
    const userId = req.params.userId;
    const selectSql = `SELECT * FROM time_entries WHERE userId = ?`;
    
    db.all(selectSql, [userId], (err, rows) => {
      if (err) {
        console.error('Error fetching user time entries:', err);
        return res.status(500).json({ error: 'Server error retrieving user entries' });
      }
      return res.json({ entries: rows });
    });
  });




// Add a route to force reset a user's clocked-in status (admin function for stuck shifts)
router.post('/reset-user-shift', (req, res) => {
    const { userId } = req.body;
    
    if (!userId) {
        return res.status(400).json({ error: 'Missing required userId field' });
    }
    
    try {
        const entries = loadEntries();
        let resetCount = 0;
        
        // Find all active shifts for this user and set them to clocked out
        entries.forEach(entry => {
            if (entry.userId && 
                entry.userId.toString() === userId.toString() && 
                entry.isClockedIn === true && 
                !entry.clockOut) {
                
                // Close the shift
                entry.isClockedIn = false;
                entry.clockOut = new Date().toISOString();
                const clockInTime = new Date(entry.clockIn).getTime();
                const clockOutTime = new Date(entry.clockOut).getTime();
                entry.duration = Math.floor((clockOutTime - clockInTime) / 1000);
                entry.lastModified = new Date().toISOString();
                entry.adminReset = true; // Mark as admin reset
                
                resetCount++;
            }
        });
        
        if (resetCount === 0) {
            return res.status(200).json({ message: 'No active shifts found for this user' });
        }
        
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save updated entries' });
        }
        
        return res.status(200).json({ 
            message: `Reset ${resetCount} active shifts for user`, 
            count: resetCount 
        });
    } catch (error) {
        console.error('Error resetting user shifts:', error);
        return res.status(500).json({ error: 'Server error resetting user shifts' });
    }
});

// Add a manual entry route
router.post('/manual-entry', (req, res) => {
    const { userId, clockIn, clockOut, description } = req.body;
    
    if (!userId || !clockIn || !clockOut) {
        return res.status(400).json({ error: 'Missing required fields (userId, clockIn, clockOut)' });
    }
    
    try {
        // Validate dates
        const clockInDate = new Date(clockIn);
        const clockOutDate = new Date(clockOut);
        
        if (isNaN(clockInDate.getTime()) || isNaN(clockOutDate.getTime())) {
            return res.status(400).json({ error: 'Invalid date format' });
        }
        
        if (clockOutDate <= clockInDate) {
            return res.status(400).json({ error: 'Clock out time must be after clock in time' });
        }
        
        // Calculate duration in seconds
        const durationMs = clockOutDate.getTime() - clockInDate.getTime();
        const durationSeconds = Math.floor(durationMs / 1000);
        
        const entries = loadEntries();
        
        const newEntry = {
            shiftId: uuidv4(),
            userId: userId,
            clockIn: clockIn,
            clockOut: clockOut,
            isClockedIn: false, // Manual entries are always completed shifts
            duration: durationSeconds,
            description: description || 'Manual entry',
            type: 'manual',
            timestamp: new Date().toISOString()
        };
        
        entries.push(newEntry);
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save manual entry' });
        }
        
        return res.status(201).json({ message: 'Manual entry saved', entry: newEntry });
    } catch (error) {
        console.error('Error creating manual entry:', error);
        return res.status(500).json({ error: 'Server error creating manual entry' });
    }
});

// Move the /latest-completed route BEFORE any parameterized routes
router.get('/latest-completed', (req, res) => {
  console.log('Accessing /latest-completed route');
  
  // First verify we have data
  db.get('SELECT COUNT(*) as count FROM time_entries', [], (err, result) => {
    if (err) {
      console.error('Error counting entries:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    console.log(`Found ${result.count} time entries`);

    if (result.count === 0) {
      return res.json({
        latestEntries: [],
        mostRecent: null
      });
    }

    // Get the latest completed entries
    const latestEntriesQuery = `
      SELECT 
        t.id,
        t.userId,
        u.name as userName,
        t.clockIn,
        t.clockOut,
        t.isClockedIn,
        t.taskId,
        tasks.name as taskName,
        t.description,
        t.approvalStatus,
        t.createdAt,
        t.updatedAt,
        COALESCE(
          t.duration,
          ROUND((julianday(COALESCE(t.clockOut, datetime('now'))) - julianday(t.clockIn)) * 24 * 60)
        ) as duration
      FROM time_entries t
      LEFT JOIN users u ON t.userId = u.id
      LEFT JOIN tasks ON t.taskId = tasks.id
      WHERE t.clockOut IS NOT NULL
      ORDER BY t.clockOut DESC
      LIMIT 3
    `;

    db.all(latestEntriesQuery, [], (err, latestEntries) => {
      if (err) {
        console.error('Error fetching latest entries:', err);
        return res.status(500).json({ error: 'Failed to fetch latest entries' });
      }

      console.log('Latest entries:', latestEntries);

      // Get most recent activity
      const mostRecentQuery = `
        SELECT 
          t.id,
          t.userId,
          u.name as userName,
          t.clockIn,
          t.clockOut,
          t.isClockedIn,
          t.taskId,
          tasks.name as taskName,
          t.description,
          t.approvalStatus,
          t.createdAt,
          t.updatedAt,
          COALESCE(
            t.duration,
            ROUND((julianday(COALESCE(t.clockOut, datetime('now'))) - julianday(t.clockIn)) * 24 * 60)
          ) as duration
        FROM time_entries t
        LEFT JOIN users u ON t.userId = u.id
        LEFT JOIN tasks ON t.taskId = tasks.id
        ORDER BY t.createdAt DESC
        LIMIT 1
      `;

      db.get(mostRecentQuery, [], (err, mostRecent) => {
        if (err) {
          console.error('Error fetching most recent activity:', err);
          return res.status(500).json({ error: 'Failed to fetch most recent activity' });
        }

        console.log('Most recent activity:', mostRecent);

        return res.json({
          latestEntries: latestEntries || [],
          mostRecent: mostRecent || null
        });
      });
    });
  });
});

// Add a debug route to check database contents
router.get('/debug', (req, res) => {
  Promise.all([
    // Check time_entries
    new Promise((resolve, reject) => {
      db.all('SELECT * FROM time_entries', [], (err, rows) => {
        if (err) reject(err);
        else resolve({ table: 'time_entries', data: rows });
      });
    }),
    // Check users
    new Promise((resolve, reject) => {
      db.all('SELECT * FROM users', [], (err, rows) => {
        if (err) reject(err);
        else resolve({ table: 'users', data: rows });
      });
    }),
    // Check tasks
    new Promise((resolve, reject) => {
      db.all('SELECT * FROM tasks', [], (err, rows) => {
        if (err) reject(err);
        else resolve({ table: 'tasks', data: rows });
      });
    })
  ])
  .then(results => {
    res.json({ tables: results });
  })
  .catch(error => {
    console.error('Debug route error:', error);
    res.status(500).json({ error: 'Failed to fetch debug data' });
  });
});





////Admin Time Routes might need to be moved to a new file
router.get('/pending-shifts', (req, res) => {
  const sql = `
    SELECT 
      t.id,
      t.userId,
      u.name as userName,
      t.clockIn,
      t.clockOut,
      t.isClockedIn,
      COALESCE(t.hours_worked, 
        ROUND((julianday(t.clockOut) - julianday(t.clockIn)) * 24, 2)
      ) as hours_worked,
      t.duration,
      t.taskId,
      COALESCE(t.description, '') as description,
      COALESCE(t.approvalStatus, 'pending') as approvalStatus,
      t.updatedAt,
      tasks.name as taskName
    FROM time_entries t
    LEFT JOIN users u ON t.userId = u.id
    LEFT JOIN tasks ON t.taskId = tasks.id
    WHERE t.clockOut IS NOT NULL 
    AND t.isClockedIn = 0
    AND (t.approvalStatus IS NULL OR t.approvalStatus = 'pending')
    ORDER BY t.clockIn DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching pending shifts:', err);
      return res.status(500).json({ error: 'Server error retrieving pending shifts' });
    }
    return res.json({ entries: rows || [] });
  });
});

// Admin Recent Processed Entries - Approved or Rejected
router.get('/recent-processed', (req, res) => {
  const sql = `
    SELECT 
      t.id,
      t.userId,
      COALESCE(u.name, 'Unknown Employee') as userName,
      t.clockIn,
      t.clockOut,
      COALESCE(t.isClockedIn, 0) as isClockedIn,
      t.duration,
      COALESCE(t.hours_worked, 0) as hours_worked,
      t.taskId,
      COALESCE(t.description, '') as description,
      COALESCE(t.approvalStatus, 'pending') as approvalStatus,
      COALESCE(t.createdAt, CURRENT_TIMESTAMP) as createdAt,
      COALESCE(t.updatedAt, CURRENT_TIMESTAMP) as updatedAt
    FROM time_entries t
    LEFT JOIN users u ON t.userId = u.id
    WHERE t.approvalStatus IN ('approved', 'rejected')
    ORDER BY t.updatedAt DESC
    LIMIT 3
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching recent processed entries:', err);
      return res.status(500).json({ error: 'Server error retrieving recent entries' });
    }
    return res.json({ entries: rows });
  });
});

// Temporary debug route
router.get('/debug/users', (req, res) => {
  db.all('SELECT * FROM users', [], (err, users) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
    return res.json({ users });
  });
});








// Move your existing routes AFTER the /latest-completed route
router.get('/:id', (req, res) => {
  const userId = req.params.id;
  try {
      const entries = loadEntries();
      const userEntries = entries.filter(entry => 
          entry.userId && entry.userId.toString() === userId.toString()
      );
      
      if (userEntries.length === 0) {
          return res.status(404).json({ 
              error: 'No entries found for this user',
              userId: userId
          });
      }
      
      return res.json({ entries: userEntries });
  } catch (error) {
      console.error(`Error getting entries for user ${userId}:`, error);
      return res.status(500).json({ error: 'Server error retrieving user entries' });
  }
});







module.exports = router;