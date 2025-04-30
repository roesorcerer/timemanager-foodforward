import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';

const router = express.Router();

// Routes
router.get('/', (req, res) => {
    res.json({
        message: 'Time route is active.',
        tip: 'Use /time/createtime to log time and /time/entries to view all logs.',
    });
});

// Get all entries for all users (Admin View)
router.get('/entries', (req, res) => {
    console.log('Fetching all time entries...');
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
        ORDER BY t.updatedAt DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('Error fetching time entries:', err);
            return res.status(500).json({ error: 'Server error retrieving time entries' });
        }
        console.log(`Found ${rows.length} total entries`);
        return res.json(rows);
    });
});

// Create a new time entry
router.post('/createtime', (req, res) => {
    const { userId, clockIn, isClockedIn, createdAt, updatedAt } = req.body;
    console.log('Creating new time entry:', { userId, clockIn, isClockedIn });

    const sql = `
        INSERT INTO time_entries (
            userId, clockIn, isClockedIn, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [userId, clockIn, isClockedIn, createdAt, updatedAt], function(err) {
        if (err) {
            console.error('Error creating time entry:', err);
            return res.status(500).json({ error: 'Failed to create time entry', details: err.message });
        }
        return res.status(201).json({
            message: 'Time entry created successfully',
            timeEntryId: this.lastID
        });
    });
});

// Update a time entry
router.put('/updatetime/:id', (req, res) => {
    const { id } = req.params;
    const { clockOut, duration, hours_worked, taskId, description } = req.body;
    console.log(`Updating time entry ${id} with clock out time, task, and description`);

    const sql = `
        UPDATE time_entries 
        SET clockOut = ?, 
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
      const duration = Math.floor((clockOutMs - clockInMs) / (1000)); // Duration in minutes

      const updateSql = `
        UPDATE time_entries
        SET clockOut = ?,
            duration = ?,
            isClockedIn = 0,
            duration = ?,
            hours_worked = ?,
            updatedAt = datetime('now'),
            taskId = COALESCE(?, taskId),
            description = COALESCE(?, description)
        WHERE id = ?
    `;

    db.run(sql, [clockOut, duration, hours_worked, taskId, description, id], function(err) {
        if (err) {
            console.error('Error updating time entry:', err);
            return res.status(500).json({ error: 'Server error updating time entry' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Time entry not found' });
        }
        console.log(`Updated time entry ${id}`);
        // Fetch and return the updated entry
        db.get('SELECT * FROM time_entries WHERE id = ?', [id], (err, row) => {
            if (err) {
                console.error('Error fetching updated time entry:', err);
                return res.status(500).json({ error: 'Server error fetching updated entry' });
            }
            return res.json(row);
        });
    });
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

// Get latest completed entries
router.get('/latest-completed', (req, res) => {
    console.log('Fetching latest completed entries...');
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
        WHERE t.clockOut IS NOT NULL
        ORDER BY t.updatedAt DESC
        LIMIT 10
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('Error fetching latest completed entries:', err);
            return res.status(500).json({ error: 'Server error retrieving latest entries' });
        }
        console.log(`Found ${rows.length} completed entries`);
        return res.json({ 
            latestEntries: rows,
            mostRecent: rows[0] || null
        });
    });
});

// Get pending shifts
router.get('/pending-shifts', (req, res) => {
    console.log('Fetching pending shifts...');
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
        WHERE t.approvalStatus = 'pending'
        ORDER BY t.updatedAt DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('Error fetching pending shifts:', err);
            return res.status(500).json({ error: 'Server error retrieving pending shifts' });
        }
        console.log(`Found ${rows.length} pending shifts`);
        return res.json(rows);
    });
});

// Get recent processed entries
router.get('/recent-processed', (req, res) => {
    console.log('Fetching recent processed entries...');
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
            COALESCE(t.approvalStatus, 'approved') as approvalStatus,
            COALESCE(t.createdAt, CURRENT_TIMESTAMP) as createdAt,
            COALESCE(t.updatedAt, CURRENT_TIMESTAMP) as updatedAt
        FROM time_entries t
        LEFT JOIN users u ON t.userId = u.id
        WHERE t.approvalStatus = 'approved'
        ORDER BY t.updatedAt DESC
        LIMIT 10
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('Error fetching recent processed entries:', err);
            return res.status(500).json({ error: 'Server error retrieving recent entries' });
        }
        console.log(`Found ${rows.length} processed entries`);
        return res.json(rows);
    });
});

export default router;