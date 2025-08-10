import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';


const router = express.Router();

/**
 * @swagger
 * /api/time:
 *   get:
 *     summary: Get time route information
 *     description: Returns basic information about the time tracking API
 *     tags: [Time]
 *     responses:
 *       200:
 *         description: Time route information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 tip:
 *                   type: string
 */
router.get('/', (req, res) => {
    res.json({
        message: 'Time route is active.',
        tip: 'Use /time/createtime to log time and /time/entries to view all logs.',
    });
});

/**
 * @swagger
 * /api/time/entries:
 *   get:
 *     summary: Get all time entries
 *     description: Retrieve all time entries for all users (Admin View)
 *     tags: [Time]
 *     responses:
 *       200:
 *         description: Time entries retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   userId:
 *                     type: string
 *                   userName:
 *                     type: string
 *                   clockIn:
 *                     type: string
 *                     format: date-time
 *                   clockOut:
 *                     type: string
 *                     format: date-time
 *                   isClockedIn:
 *                     type: integer
 *                   duration:
 *                     type: number
 *                   hours_worked:
 *                     type: number
 *                   taskId:
 *                     type: string
 *                   description:
 *                     type: string
 *                   approvalStatus:
 *                     type: string
 *                     enum: [pending, approved, rejected]
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Server error
 */
router.get('/entries', (req, res) => {
    console.log('Fetching all time entries...');
    const sql = `
        SELECT 
            t.entryId,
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

/**
 * @swagger
 * /api/time/createtime:
 *   post:
 *     summary: Create a new time entry
 *     description: Create a new time tracking entry for a user
 *     tags: [Time]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - entryId
 *               - userId
 *               - clockIn
 *               - duration
 *               - hours_worked
 *               - taskId
 *               - description
 *             properties:
 *               entryId:
 *                 type: string
 *                 description: Unique ID of the time entry
 *               userId:
 *                 type: string
 *                 description: ID of the user associated with the entry
 *               clockIn:
 *                 type: string
 *                 format: date-time
 *                 description: Clock-in time in ISO format
 *               clockOut:
 *                 type: string
 *                 format: date-time
 *                 description: Clock-out time in ISO format (optional)
 *               isClockedIn:
 *                 type: integer
 *                 enum: [0, 1]
 *                 default: 0
 *                 description: Whether the user is currently clocked in
 *               hours_worked:
 *                 type: number
 *                 description: Total number of hours worked
 *               duration:
 *                 type: number
 *                 description: Total duration in minutes
 *               taskId:
 *                 type: string
 *                 description: ID of the task associated with this entry
 *               description:
 *                 type: string
 *                 description: Description of the work done
 *               approvalStatus:
 *                 type: string
 *                 default: pending
 *                 enum: [pending, approved, rejected]
 *                 description: Approval status of the time entry
 *               createdAt:
 *                 type: string
 *                 format: date-time
 *                 description: Creation timestamp (optional; defaults to now)
 *               updatedAt:
 *                 type: string
 *                 format: date-time
 *                 description: Last update timestamp (optional; defaults to now)
 *     responses:
 *       201:
 *         description: Time entry created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 timeEntryId:
 *                   type: string
 *                 entry:
 *                   type: object
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Failed to create or fetch the time entry
 */

router.post('/createtime', (req, res) => {
    console.log('=== START: Create Time Entry ===');
    console.log('Raw request body:', JSON.stringify(req.body, null, 2));

    const timeEntry = {
        entryId: req.body.entryId,
        userId: req.body.userId,
        clockIn: req.body.clockIn,
        clockOut: req.body.clockOut,
        isClockedIn: req.body.isClockedIn || 0,
        hours_worked: req.body.hours_worked,
        duration: req.body.duration,
        description: req.body.description,
        approvalStatus: req.body.approvalStatus || 'pending',
        createdAt: req.body.createdAt || new Date().toISOString(),
        updatedAt: req.body.updatedAt || new Date().toISOString()
    };

    const selectedTasks = req.body.selectedTasks;

    if (!Array.isArray(selectedTasks) || selectedTasks.length === 0) {
    return res.status(400).json({ error: 'At least one task must be selected for a time entry.' });
}

    console.log('Processed time entry:', JSON.stringify(timeEntry, null, 2));

    // Validate all required fields
    const requiredFields = ['entryId','userId', 'clockIn', 'duration', 'hours_worked'];
    const missingFields = requiredFields.filter(field => {
        // Special handling for numeric fields that can be 0
        if (field === 'duration' || field === 'hours_worked') {
            return timeEntry[field] === undefined || timeEntry[field] === null;
        }
        return !timeEntry[field];
    });
    
    if (missingFields.length > 0) {
        console.error('Missing required fields:', missingFields);
        return res.status(400).json({ 
            error: 'Missing required fields', 
            missingFields 
        });
    }

    // Ensures description empty string is NULL
    if (timeEntry.description === '') {
    timeEntry.description = null;
    }

    const sql = `
        INSERT INTO time_entries (
            entryId,
            userId,
            clockIn,
            clockOut,
            isClockedIn,
            hours_worked,
            duration,
            description,
            approvalStatus,
            createdAt,
            updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        timeEntry.entryId,
        timeEntry.userId,
        timeEntry.clockIn,
        timeEntry.clockOut,
        timeEntry.isClockedIn,
        timeEntry.hours_worked,
        timeEntry.duration,
        timeEntry.description,
        timeEntry.approvalStatus,
        timeEntry.createdAt,
        timeEntry.updatedAt
    ];

    console.log('SQL query:', sql);
    console.log('SQL parameters:', JSON.stringify(params, null, 2));

    db.run(sql, params, function(err) {
        if (err) {
            console.error('Error creating time entry:', err);
            return res.status(500).json({ error: 'Failed to create time entry', details: err.message });
        }

        if (Array.isArray(selectedTasks) && selectedTasks.length > 0) {
            const sql = `
                INSERT INTO time_entry_performed_tasks (timeEntryId, taskId)
                VALUES (?, ?)
            `;
            const statement = db.prepare(sql);

            let completed = 0;
            let hasError = false;

            selectedTasks.forEach((taskId) => {
                statement.run(timeEntry.entryId, taskId, (err) => {
                    if (err) {
                        console.error(`Failed to insert performed task (${taskId}):`, err.message);
                        hasError = true;
                    }
                    completed++;

                    if (completed === selectedTasks.length) {
                        statement.finalize((finalizeErr) => {
                            if (finalizeErr) {
                                console.error('Error finalizing time_entry_performed_tasks statement:', finalizeErr.message);
                            }

                            // Fetch and return the created entry
                            db.get('SELECT * FROM time_entries WHERE entryId = ?', [timeEntry.entryId], (err, row) => {
                                if (err) {
                                    console.error('Error fetching created time entry:', err);
                                    return res.status(500).json({ error: 'Failed to fetch created time entry' });
                                }
                                console.log('Retrieved created entry:', JSON.stringify(row, null, 2));
                                console.log('=== END: Create Time Entry ===');
                                return res.status(201).json({
                                    message: 'Time entry created successfully',
                                    timeEntryId: timeEntry.entryId,
                                    entry: row
                                });
                            });
                        });
                    }
        });
    });
} else {
    // No performed tasks, just return the time entry
    db.get('SELECT * FROM time_entries WHERE entryId = ?', [timeEntry.entryId], (err, row) => {
        if (err) {
            console.error('Error fetching created time entry:', err);
            return res.status(500).json({ error: 'Failed to fetch created time entry' });
        }
        console.log('Retrieved created entry:', JSON.stringify(row, null, 2));
        console.log('=== END: Create Time Entry ===');
        return res.status(201).json({
            message: 'Time entry created successfully',
            timeEntryId: timeEntry.entryId,
            entry: row
        });
    });
}

    });

});


router.post('/clockin', (req, res) => {
    console.log('=== START: Clock In Entry ===');
    console.log('Raw request body:', JSON.stringify(req.body, null, 2));

    const timeEntry = {
        entryId: req.body.entryId,
        userId: req.body.userId,
        clockIn: req.body.clockIn,
        clockOut: req.body.clockOut || null,
        isClockedIn: req.body.isClockedIn || 1,
        hours_worked: req.body.hours_worked || 0,
        duration: req.body.duration || 0,
        description: req.body.description || 'Clocked in',
        approvalStatus: req.body.approvalStatus || 'pending',
        createdAt: req.body.createdAt,
        updatedAt: req.body.updatedAt,
    };

    console.log('Processed clock-in time entry:', JSON.stringify(timeEntry, null, 2));

    const requiredFields = ['entryId', 'userId', 'clockIn', 'duration', 'hours_worked'];
    const missingFields = requiredFields.filter(field => {
        if (field === 'duration' || field === 'hours_worked') {
            return timeEntry[field] === undefined || timeEntry[field] === null;
        }
        return !timeEntry[field];
    });

    if (missingFields.length > 0) {
        console.error('Missing required fields:', missingFields);
        return res.status(400).json({
            error: 'Missing required fields',
            missingFields
        });
    }

    if (timeEntry.description === '') {
        timeEntry.description = null;
    }

    const sql = `
        INSERT INTO time_entries (
            entryId,
            userId,
            clockIn,
            clockOut,
            isClockedIn,
            hours_worked,
            duration,
            description,
            approvalStatus,
            createdAt,
            updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        timeEntry.entryId,
        timeEntry.userId,
        timeEntry.clockIn,
        timeEntry.clockOut,
        timeEntry.isClockedIn,
        timeEntry.hours_worked,
        timeEntry.duration,
        timeEntry.description,
        timeEntry.approvalStatus,
        timeEntry.createdAt,
        timeEntry.updatedAt
    ];

    console.log('SQL query:', sql);
    console.log('SQL parameters:', JSON.stringify(params, null, 2));

    db.run(sql, params, function(err) {
        if (err) {
            console.error('Error creating clock-in entry:', err);
            return res.status(500).json({ error: 'Failed to create clock-in entry', details: err.message });
        }

        db.get('SELECT * FROM time_entries WHERE entryId = ?', [timeEntry.entryId], (err, row) => {
            if (err) {
                console.error('Error fetching clock-in entry:', err);
                return res.status(500).json({ error: 'Failed to fetch clock-in entry' });
            }

            console.log('Retrieved clock-in entry:', JSON.stringify(row, null, 2));
            console.log('=== END: Clock In Entry ===');
            return res.status(201).json({
                message: 'Clock-in entry created successfully',
                timeEntryId: timeEntry.entryId,
                entry: row
            });
        });
    });
});


/**
 * @swagger
 * /api/time/updatetime/{id}:
 *   put:
 *     summary: Update a time entry
 *     description: Update an existing time entry by ID
 *     tags: [Time]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Time entry ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               clockOut:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: number
 *               hours_worked:
 *                 type: number
 *               taskId:
 *                 type: string
 *               description:
 *                 type: string
 *               isClockedIn:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Time entry updated successfully
 *       404:
 *         description: Time entry not found
 *       500:
 *         description: Server error
 */
router.put('/updatetime/:entryId', (req, res) => {
    const { entryId } = req.params;
    const { clockOut, duration, hours_worked, description: rawDescription, isClockedIn, updatedAt } = req.body;
    console.log(`Updating time entry ${entryId} with:`, req.body);

    const description = rawDescription === '' ? null : rawDescription;

    
    const sql = `
        UPDATE time_entries 
        SET clockOut = ?,
            duration = ?,
            hours_worked = ?,
            description = ?,
            isClockedIn = ?,
            updatedAt = ?
        WHERE entryId = ?
    `;

    db.run(sql, [clockOut, duration, hours_worked, description, isClockedIn || 0, updatedAt, entryId], function(err) {
        if (err) {
            console.error('Error updating time entry:', err);
            return res.status(500).json({ error: 'Server error updating time entry' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Time entry not found' });
        }
        console.log(`Updated time entry ${entryId}`);
        // Fetch and return the updated entry
        db.get('SELECT * FROM time_entries WHERE entryId = ?', [entryId], (err, row) => {
            if (err) {
                console.error('Error fetching updated time entry:', err);
                return res.status(500).json({ error: 'Server error fetching updated entry' });
            }
            return res.json(row);
        });
    });
});

/**
 * @swagger
 * /api/time/get_one_time:
 *   get:
 *     summary: Get a specific time entry
 *     description: Retrieve a specific time entry by shift ID and user ID
 *     tags: [Time]
 *     parameters:
 *       - in: query
 *         name: shiftId
 *         required: true
 *         schema:
 *           type: string
 *         description: Shift ID
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: Time entry retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 timeEntry:
 *                   type: object
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: Time entry not found
 *       500:
 *         description: Server error
 */
router.get('/get_one_time', (req, res) => {
    const { shiftId, userId } = req.query;

    if (!userId || !shiftId) {
        return res.status(400).json({ error: 'Missing required get fields (userId or shiftId)' });
    }
    
    const sql = `
        SELECT * FROM time_entries 
        WHERE userId = ? AND entryId = ?
    `;
    
    db.get(sql, [userId, shiftId], (err, row) => {
        if (err) {
            console.error('Error getting time entry:', err);
            return res.status(500).json({ error: 'Server error retrieving time entry' });
        }
        if (!row) {
            return res.status(404).json({ error: 'Time entry not found' });
        }
        return res.json({ timeEntry: row });
    });
});

/**
 * @swagger
 * /api/time/updatetime:
 *   post:
 *     summary: Update time entry with clock out
 *     description: Update an active time entry with clock out time
 *     tags: [Time]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - clockOutTime
 *             properties:
 *               userId:
 *                 type: string
 *               clockOutTime:
 *                 type: string
 *                 format: date-time
 *               taskId:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Time entry updated successfully
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: No active shift found
 *       500:
 *         description: Server error
 */
router.post('/updatetime', (req, res) => {
    const { userId, clockOutTime, taskId, description } = req.body;

    if (!userId || !clockOutTime) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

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
        const duration = Math.floor((clockOutMs - clockInMs) / (1000)); // Duration in seconds
        const hours_worked = duration / 3600; // Convert to hours

        const updateSql = `
            UPDATE time_entries
            SET clockOut = ?,
                duration = ?,
                isClockedIn = 0,
                hours_worked = ?,
                updatedAt = datetime('now'),
                taskId = COALESCE(?, taskId),
                description = COALESCE(?, description)
            WHERE entryId = ?
        `;

        db.run(updateSql, [clockOutTime, duration, hours_worked, taskId, description, activeRow.entryId], function(err) {
            if (err) {
                console.error('Error updating time entry:', err);
                return res.status(500).json({ error: 'Server error updating time entry' });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Time entry not found' });
            }
            console.log(`Updated time entry ${activeRow.entryId}`);
            // Fetch and return the updated entry
            db.get('SELECT * FROM time_entries WHERE entryId = ?', [activeRow.entryId], (err, row) => {
                if (err) {
                    console.error('Error fetching updated time entry:', err);
                    return res.status(500).json({ error: 'Server error fetching updated entry' });
                }
                return res.json(row);
            });
        });
    });
});

/**
 * @swagger
 * /api/time/approve-shift:
 *   post:
 *     summary: Approve or reject a shift
 *     description: Update the approval status of a time entry
 *     tags: [Time]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shiftId
 *               - approvalStatus
 *             properties:
 *               shiftId:
 *                 type: string
 *               approvalStatus:
 *                 type: string
 *                 enum: [approved, rejected]
 *     responses:
 *       200:
 *         description: Shift status updated successfully
 *       400:
 *         description: Missing or invalid shiftId/approvalStatus
 *       404:
 *         description: No shift found with that ID
 *       500:
 *         description: Server error
 */
router.post('/approve-shift', (req, res) => {
    const { shiftId, approvalStatus } = req.body;

    if (!shiftId || !['approved', 'rejected'].includes(approvalStatus)) {
        return res.status(400).json({ error: 'Missing or invalid shiftId/approvalStatus' });
    }

    const updateSql = `
        UPDATE time_entries
        SET approvalStatus = ?,
            updatedAt = datetime('now')
        WHERE entryId = ?
    `;

    db.run(updateSql, [approvalStatus, shiftId], function(err) {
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

/**
 * @swagger
 * /api/time/entries/user/{userId}:
 *   get:
 *     summary: Get user's time entries
 *     description: Retrieve all time entries for a specific user
 *     tags: [Time]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User's time entries retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 entries:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Server error
 */
router.get('/entries/user/:userId', (req, res) => {
  const userId = req.params.userId;
  console.log(`[Time Route] Fetching entries for user ${userId}`);
  
  const selectSql = `
      SELECT * FROM time_entries 
      WHERE userId = ?
      ORDER BY createdAt DESC
  `;
  
  db.all(selectSql, [userId], (err, rows) => {
      if (err) {
          console.error('[Time Route] Error fetching user time entries:', err);
          return res.status(500).json({ error: 'Server error retrieving user entries' });
      }
      console.log(`[Time Route] Found ${rows.length} entries for user ${userId}`);
      return res.json({ entries: rows });
  });
});


/**
 * @swagger
 * /api/time/latest-completed:
 *   get:
 *     summary: Get latest completed entries
 *     description: Retrieve the 10 most recent completed time entries
 *     tags: [Time]
 *     responses:
 *       200:
 *         description: Latest completed entries retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 latestEntries:
 *                   type: array
 *                   items:
 *                     type: object
 *                 mostRecent:
 *                   type: object
 *                   nullable: true
 *       500:
 *         description: Server error
 */
router.get('/latest-completed', (req, res) => {
    console.log('Fetching latest completed entries...');
    const sql = `
        SELECT 
            t.entryId,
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

/**
 * @swagger
 * /api/time/pending-shifts:
 *   get:
 *     summary: Get pending shifts
 *     description: Retrieve all time entries with pending approval status
 *     tags: [Time]
 *     responses:
 *       200:
 *         description: Pending shifts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 entries:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Server error
 */
router.get('/pending-shifts', (req, res) => {
    console.log('Fetching pending shifts...');
    const sql = `
        SELECT 
            t.entryId,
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
        return res.json({ entries: rows });
    });
});

/**
 * @swagger
 * /api/time/recent-processed:
 *   get:
 *     summary: Get recent processed entries
 *     description: Retrieve the 10 most recent approved time entries
 *     tags: [Time]
 *     responses:
 *       200:
 *         description: Recent processed entries retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 entries:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Server error
 */
router.get('/recent-processed', (req, res) => {
    console.log('Fetching recent processed entries...');
    const sql = `
        SELECT 
            t.entryId,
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
        return res.json({ entries: rows });
    });
});

/**
 * @swagger
 * /api/time/manualentry:
 *   post:
 *     summary: Create a manual time entry
 *     description: Create a time entry manually (for completed shifts)
 *     tags: [Time]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - clockIn
 *               - duration
 *               - hours_worked
 *               - taskId
 *               - description
 *             properties:
 *               userId:
 *                 type: string
 *               clockIn:
 *                 type: string
 *                 format: date-time
 *               clockOut:
 *                 type: string
 *                 format: date-time
 *               hours_worked:
 *                 type: number
 *               duration:
 *                 type: number
 *               taskId:
 *                 type: string
 *               description:
 *                 type: string
 *               approvalStatus:
 *                 type: string
 *                 enum: [pending, approved, rejected]
 *                 default: pending
 *     responses:
 *       201:
 *         description: Manual time entry created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 timeEntryId:
 *                   type: integer
 *                 entry:
 *                   type: object
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Server error
 */
router.post('/manualentry', (req, res) => {
    console.log('=== START: Create Manual Time Entry ===');
    console.log('Raw request body:', JSON.stringify(req.body, null, 2));

    const timeEntry = {
        userId: req.body.userId,
        clockIn: req.body.clockIn,
        clockOut: req.body.clockOut,
        isClockedIn: 0, // Manual entries are always completed
        hours_worked: req.body.hours_worked,
        duration: req.body.duration,
        taskId: req.body.taskId,
        description: req.body.description,
        approvalStatus: req.body.approvalStatus || 'pending',
        createdAt: req.body.createdAt || new Date().toISOString(),
        updatedAt: req.body.updatedAt || new Date().toISOString()
    };

    console.log('Processed time entry:', JSON.stringify(timeEntry, null, 2));

    // Validate all required fields
    const requiredFields = ['userId', 'clockIn', 'duration', 'hours_worked', 'taskId', 'description'];
    const missingFields = requiredFields.filter(field => {
        // Special handling for numeric fields that can be 0
        if (field === 'duration' || field === 'hours_worked') {
            return timeEntry[field] === undefined || timeEntry[field] === null;
        }
        return !timeEntry[field];
    });
    
    if (missingFields.length > 0) {
        console.error('Missing required fields:', missingFields);
        return res.status(400).json({ 
            error: 'Missing required fields', 
            missingFields 
        });
    }

    const sql = `
        INSERT INTO time_entries (
            userId,
            clockIn,
            clockOut,
            isClockedIn,
            hours_worked,
            duration,
            taskId,
            description,
            approvalStatus,
            createdAt,
            updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        timeEntry.userId,
        timeEntry.clockIn,
        timeEntry.clockOut,
        timeEntry.isClockedIn,
        timeEntry.hours_worked,
        timeEntry.duration,
        timeEntry.taskId,
        timeEntry.description,
        timeEntry.approvalStatus,
        timeEntry.createdAt,
        timeEntry.updatedAt
    ];

    console.log('SQL query:', sql);
    console.log('SQL parameters:', JSON.stringify(params, null, 2));

    db.run(sql, params, function(err) {
        if (err) {
            console.error('Error creating manual time entry:', err);
            return res.status(500).json({ error: 'Failed to create manual time entry', details: err.message });
        }


        // Fetch and return the created entry
        db.get('SELECT * FROM time_entries WHERE entryId = ?', [entryId], (err, row) => {
            if (err) {
                console.error('Error fetching created manual time entry:', err);
                return res.status(500).json({ error: 'Failed to fetch created manual time entry' });
            }
            console.log('Retrieved created entry:', JSON.stringify(row, null, 2));
            console.log('=== END: Create Manual Time Entry ===');
            return res.status(201).json({
                message: 'Manual time entry created successfully',
                timeEntryId: entryId,
                entry: row
            });
        });
    });
});



router.get('/weekly-shifts', (req, res) => {
  const { userId, startDate, endDate } = req.query;
  if (!userId || !startDate || !endDate) {
    return res.status(400).json({ error: 'Missing userId, startDate, or endDate' });
  }

  // Hardcoded central time offset 
  const tzOffset = '-5 hours'; // CDT = -5, 

  console.log(
    `Fetching non-rejected shifts for user ${userId} from ${startDate} to ${endDate} (${tzOffset} offset)...`
  );

  const sql = `
    SELECT 
      t.entryId,
      t.userId,
      COALESCE(u.name, 'Unknown Employee') as userName,
      t.clockIn,
      t.clockOut,
      COALESCE(t.isClockedIn, 0) as isClockedIn,
      COALESCE(
        t.duration,
        (strftime('%s', t.clockOut) - strftime('%s', t.clockIn))
      ) as duration,
      COALESCE(t.hours_worked, 0) as hours_worked,
      COALESCE(t.description, '') as description,
      COALESCE(t.approvalStatus, 'pending') as approvalStatus,
      COALESCE(t.createdAt, CURRENT_TIMESTAMP) as createdAt,
      COALESCE(t.updatedAt, CURRENT_TIMESTAMP) as updatedAt
    FROM time_entries t
    LEFT JOIN users u ON t.userId = u.id
    WHERE t.userId = ? 
      AND t.approvalStatus IN ('pending', 'approved')
      AND datetime(t.clockOut, '${tzOffset}') >= datetime(?, 'start of day', '${tzOffset}')
      AND datetime(t.clockOut, '${tzOffset}') < datetime(?, '+1 day', 'start of day', '${tzOffset}')
    ORDER BY t.updatedAt DESC
  `;

  db.all(sql, [userId, startDate, endDate], (err, rows) => {
    if (err) {
      console.error('Error fetching shifts:', err);
      return res.status(500).json({ error: 'Server error retrieving shifts' });
    }
    res.json({ entries: rows });
  });
});



router.post('/:entryId/tasks', (req, res) => {
  const { entryId } = req.params;
  const { taskIds } = req.body;

  if (!Array.isArray(taskIds) || taskIds.length === 0) {
    return res.status(400).json({ error: 'taskIds must be a non-empty array' });
  }

  const insertSql = `
    INSERT INTO time_entry_performed_tasks (timeEntryId, taskId)
    VALUES ${taskIds.map(() => '(?, ?)').join(',')}
  `;
  const values = taskIds.flatMap(taskId => [entryId, taskId]);

  db.run(insertSql, values, function(err) {
    if (err) {
      console.error('Error inserting performed tasks:', err);
      return res.status(500).json({ error: 'Server error saving performed tasks' });
    }

    return res.status(200).json({ message: 'Performed tasks saved successfully' });
  });
});

router.get('/entries/user/:userId/active', (req, res) => {
  const userId = req.params.userId;
  console.log(`[Time Route] Fetching active entry for user ${userId}`);

  const sql = `
    SELECT * FROM time_entries
    WHERE userId = ? AND isClockedIn = 1 AND clockOut IS NULL
    ORDER BY createdAt DESC
    LIMIT 1
  `;

  db.get(sql, [userId], (err, row) => {
    if (err) {
      console.error('[Time Route] Error fetching active shift:', err);
      return res.status(500).json({ error: 'Server error retrieving active shift' });
    }

    if (!row) {
      console.log(`[Time Route] No active shift found for user ${userId}`);
      return res.json({ entry: null });
    }

    console.log(`[Time Route] Active shift found for user ${userId}:`, row.entryId);
    return res.json({ entry: row });
  });
});





export default router;