const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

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

    if (!userId || !clockIn) {
        return res.status(400).json({ error: 'userId and clockIn are required' });
    }

    const sql = `
        INSERT INTO time_entries (
            userId, clockIn, isClockedIn, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [userId, clockIn, isClockedIn || 1, createdAt || new Date().toISOString(), updatedAt || new Date().toISOString()], function(err) {
        if (err) {
            console.error('Error creating time entry:', err);
            return res.status(500).json({ error: 'Server error creating time entry' });
        }
        console.log(`Created time entry with ID: ${this.lastID}`);
        return res.json({ 
            id: this.lastID,
            message: 'Time entry created successfully'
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

module.exports = router;