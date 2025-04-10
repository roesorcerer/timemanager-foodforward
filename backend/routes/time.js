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

// Get entries for a specific user by ID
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

// Changing to SQLite instead of Json 
router.post('/createtime', (req, res) => {
    try {
     const { userId, clockInTime, isClockedIn, clockOutTime, hours_worked } = req.body;
     
     if (!userId || !clockInTime) {
       return res.status(400).json({ error: 'Missing required fields (userId or clockInTime)' });
     }
    
     // We assume "isClockedIn" is a boolean (true/false). Convert to 1 or 0 for DB:
     const isClockedInVal = isClockedIn ? 1 : 0;
    
     // Insert into the table
     const insertSql = `
       INSERT INTO time_entries (
         userId,
         clockIn,
         isClockedIn,
         clockOut,
         hours_worked,
         duration,
         createdAt,
         updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     `;
    
     const now = new Date().toISOString(); // for createdAt/updatedAt
    
     db.run(
       insertSql,
       [
         userId,
         clockInTime,
         isClockedInVal,
         clockOutTime || null,
         hours_worked || null,
         0,    // duration = 0 for now
         now,
         now
       ],
       function (err) {
         if (err) {
           console.error('Failed to insert time entry:', err);
           return res.status(500).json({ error: 'Failed to insert time entry' });
         }
    
         // Return the newly created row ID
         const newEntryId = this.lastID;
    
         // Optionally, you can SELECT the row back to return the entire new entry
         const selectSql = 'SELECT * FROM time_entries WHERE id = ?';
         db.get(selectSql, [newEntryId], (err, row) => {
           if (err) {
             console.error('Failed to select inserted row:', err);
             return res.status(500).json({ error: 'Insert succeeded, but failed to retrieve the entry' });
           }
    
           // Return the row as JSON
           res.status(201).json({ message: 'Entry saved', entry: row });
         });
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

// Update a time entry (clock out)
router.post('/updatetime', (req, res) => {
    console.log('[Clock Out] Received request body:', req.body);
    const { shiftId, userId, clockInTime, clockOutTime, duration, isClockedIn } = req.body;
  
    if (!shiftId || !userId) {
        return res.status(400).json({ error: 'Missing shiftId or userId for update' });
    }
  
    try {
        const entries = loadEntries();
        console.log('[Clock Out] Looking for entry with userId:', userId, 'and shiftId:', shiftId);
        
        // Log relevant entries to help debug
        const userEntries = entries.filter(e => 
            e.userId && e.userId.toString() === userId.toString()
        );
        
        console.log(`[Clock Out] Found ${userEntries.length} entries for user ${userId}`);
        
        // Find the specific time entry
        const timeEntry = entries.find(e => 
            e.userId && e.userId.toString() === userId.toString() && 
            e.shiftId === shiftId
        );
      
        if (!timeEntry) {
            console.log('[Clock Out] No match found for', userId, shiftId);
            return res.status(404).json({ error: 'No shift found for update' });
        }
      
        console.log("[Clock Out] Updating shift:", shiftId, "with data:", req.body);
      
        // Update the time entry fields
        if (clockInTime !== null && clockInTime !== undefined) timeEntry.clockIn = clockInTime;
        if (clockOutTime !== null && clockOutTime !== undefined) timeEntry.clockOut = clockOutTime;
        if (duration !== null && duration !== undefined) timeEntry.duration = duration;
        if (isClockedIn !== null && isClockedIn !== undefined) timeEntry.isClockedIn = isClockedIn;
        
        // Update last modified timestamp
        timeEntry.lastModified = new Date().toISOString();
      
        const saved = saveEntries(entries);
        
        if (!saved) {
            return res.status(500).json({ error: 'Failed to save updated entry to file system' });
        }
      
        return res.status(200).json({ message: 'Clock-out successful', shift: timeEntry });
    } catch (error) {
        console.error('Error updating time entry:', error);
        return res.status(500).json({ error: 'Server error updating time entry' });
    }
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
    
    try {
        const entries = loadEntries();
        const userEntries = entries.filter(entry => 
            entry.userId && entry.userId.toString() === userId.toString()
        );
        
        // Return empty array instead of 404 to make frontend handling easier
        return res.json({ entries: userEntries });
    } catch (error) {
        console.error('Error getting user time entries:', error);
        return res.status(500).json({ error: 'Server error retrieving user time entries' });
    }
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

module.exports = router;