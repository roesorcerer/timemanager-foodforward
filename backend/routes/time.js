/**
 * @swagger
 * components:
 *   schemas:
 *     TimeEntry:
 *       type: object
 *       properties:
  *         id:
 *           type: string
 *         userId:
 *           type: string
 *         clockIn:
 *           type: string
 *           format: date-time
 *         clockOut:
 *           type: string
 *           format: date-time
 *         duration:
 *           type: integer
 *         hours_worked:
 *           type: integer
 *         description:
 *           type: string
 *         approvalStatus:
 *           type: string
 *           enum: [pending, approved, rejected]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 */



import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { sequelize, User, Task, Time } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';


const router = express.Router();
router.use(requireAuth);
await sequelize.sync();



// Get all time entries
/**
 * @swagger
 * /api/time-entries:
 *   get:
 *     tags:
 *       - Time Entries
 *     summary: Get all time entries
 *     responses:
 *       200:
 *         description: A list of time entries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/TimeEntry'
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res) => {
  const timeEntries = await Time.findAll();
  res.json(timeEntries);
});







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



router.get('/get_one_time', (req, res) => {
  const { entryId, shiftId, userId } = req.query;
  
  const searchId = entryId || shiftId;
  
  if (!searchId) {
    return res.status(400).json({ error: 'Missing required parameter: entryId' });
  }

  console.log(`[Time Route] Fetching time entry: ${searchId}`);

  const sql = `
    SELECT * FROM time_entries
    WHERE entryId = ?
  `;

  db.get(sql, [searchId], (err, row) => {
    if (err) {
      console.error('[Time Route] Error getting time entry:', err);
      return res.status(500).json({ error: 'Server error retrieving time entry' });
    }

    if (!row) {
      return res.status(404).json({ error: 'Time entry not found' });
    }

    console.log(`[Time Route] Time entry found: ${searchId}`);
    return res.json({ timeEntry: row });
  });
});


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

router.get('/:entryId/performed-tasks', (req, res) => {
  const { entryId } = req.params;
  console.log(`[Time Route] Fetching performed tasks for entry ${entryId}`);

  const sql = `
    SELECT 
      t.id,
      t.name,
      t.description
    FROM tasks t
    INNER JOIN time_entry_performed_tasks pt ON t.id = pt.taskId
    WHERE pt.timeEntryId = ?
    ORDER BY t.name ASC
  `;

  db.all(sql, [entryId], (err, rows) => {
    if (err) {
      console.error('[Time Route] Error fetching performed tasks:', err);
      return res.status(500).json({ error: 'Server error retrieving performed tasks' });
    }

    console.log(`[Time Route] Found ${rows.length} performed tasks for entry ${entryId}`);
    return res.json({ tasks: rows });
  });
});

router.post('/performed-tasks/bulk', (req, res) => {
  const { entryIds } = req.body;

  if (!Array.isArray(entryIds) || entryIds.length === 0) {
    return res.status(400).json({ error: 'entryIds must be a non-empty array' });
  }

  console.log(`[Time Route] Fetching performed tasks for ${entryIds.length} entries`);

  // Create placeholders for the IN clause
  const placeholders = entryIds.map(() => '?').join(',');

  const sql = `
    SELECT
      pt.timeEntryId,
      t.id,
      t.name,
      t.description
    FROM tasks t
    INNER JOIN time_entry_performed_tasks pt ON t.id = pt.taskId
    WHERE pt.timeEntryId IN (${placeholders})
    ORDER BY pt.timeEntryId, t.name ASC
  `;

  db.all(sql, entryIds, (err, rows) => {
    if (err) {
      console.error('[Time Route] Error fetching bulk performed tasks:', err);
      return res.status(500).json({ error: 'Server error retrieving bulk performed tasks' });
    }

    const entryTasks = {};
    entryIds.forEach(entryId => {
      entryTasks[entryId] = [];
    });

    rows.forEach(row => {
      const { timeEntryId, ...task } = row;
      if (!entryTasks[timeEntryId]) {
        entryTasks[timeEntryId] = [];
      }
      entryTasks[timeEntryId].push(task);
    });

    console.log(`[Time Route] Found performed tasks for ${Object.keys(entryTasks).filter(key => entryTasks[key].length > 0).length} entries`);
    return res.json({ entryTasks });
  });
});

router.put('/edit/:entryId', (req, res) => {
  const { entryId } = req.params;
  const {
    clockIn,
    clockOut,
    description,
    selectedTasks = []
  } = req.body;

  console.log(`[Time Route] Editing time entry: ${entryId}`);
  console.log('Edit data:', JSON.stringify(req.body, null, 2));

  // Validate required fields
  if (!clockIn || !clockOut) {
    return res.status(400).json({ error: 'Clock in and clock out times are required' });
  }

  if (!Array.isArray(selectedTasks) || selectedTasks.length === 0) {
    return res.status(400).json({ error: 'At least one task must be selected' });
  }

  // Calculate duration and hours worked
  const clockInTime = new Date(clockIn).getTime();
  const clockOutTime = new Date(clockOut).getTime();
  const duration = Math.floor((clockOutTime - clockInTime) / 1000); // Duration in seconds
  const hours_worked = duration / 3600; // Convert to hours

  // Validate duration is positive
  if (duration <= 0) {
    return res.status(400).json({ error: 'Clock out time must be after clock in time' });
  }

  console.log(`[Time Route] Calculated duration: ${duration}s (${hours_worked.toFixed(2)} hours)`);

  // First, check if the entry exists and is pending (only pending entries can be edited)
  const checkSql = `
    SELECT * FROM time_entries
    WHERE entryId = ? AND approvalStatus = 'pending'
  `;

  db.get(checkSql, [entryId], (err, existingEntry) => {
    if (err) {
      console.error('[Time Route] Error checking existing entry:', err);
      return res.status(500).json({ error: 'Server error checking entry' });
    }

    if (!existingEntry) {
      return res.status(404).json({ error: 'Entry not found or cannot be edited (only pending entries can be modified)' });
    }

    // Begin transaction to update entry and tasks atomically
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');

      // Update the time entry
      const updateEntrySql = `
        UPDATE time_entries 
        SET clockIn = ?,
            clockOut = ?,
            duration = ?,
            hours_worked = ?,
            description = ?,
            updatedAt = ?
        WHERE entryId = ?
      `;

      const now = new Date().toISOString();
      const cleanDescription = description && description.trim() !== '' ? description.trim() : null;

      db.run(updateEntrySql, [
        clockIn,
        clockOut,
        duration,
        hours_worked,
        cleanDescription,
        now,
        entryId
      ], function(entryUpdateErr) {
        if (entryUpdateErr) {
          console.error('[Time Route] Error updating time entry:', entryUpdateErr);
          db.run('ROLLBACK');
          return res.status(500).json({ error: 'Failed to update time entry' });
        }

        if (this.changes === 0) {
          db.run('ROLLBACK');
          return res.status(404).json({ error: 'Time entry not found' });
        }

        console.log(`[Time Route] Time entry ${entryId} updated successfully`);

        // Delete existing performed tasks
        const deleteSql = `DELETE FROM time_entry_performed_tasks WHERE timeEntryId = ?`;

        db.run(deleteSql, [entryId], function(deleteErr) {
          if (deleteErr) {
            console.error('[Time Route] Error deleting existing tasks:', deleteErr);
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Failed to update performed tasks' });
          }

          console.log(`[Time Route] Deleted ${this.changes} existing tasks for entry ${entryId}`);

          // Insert new performed tasks
          if (selectedTasks.length > 0) {
            const insertSql = `
              INSERT INTO time_entry_performed_tasks (timeEntryId, taskId)
              VALUES ${selectedTasks.map(() => '(?, ?)').join(',')}
            `;
            const values = selectedTasks.flatMap(taskId => [entryId, taskId]);

            db.run(insertSql, values, function(insertErr) {
              if (insertErr) {
                console.error('[Time Route] Error inserting new tasks:', insertErr);
                db.run('ROLLBACK');
                return res.status(500).json({ error: 'Failed to update performed tasks' });
              }

              console.log(`[Time Route] Inserted ${selectedTasks.length} new tasks for entry ${entryId}`);

              // Commit transaction
              db.run('COMMIT', (commitErr) => {
                if (commitErr) {
                  console.error('[Time Route] Error committing transaction:', commitErr);
                  return res.status(500).json({ error: 'Failed to commit changes' });
                }

                // Fetch and return the updated entry
                db.get('SELECT * FROM time_entries WHERE entryId = ?', [entryId], (err, updatedRow) => {
                  if (err) {
                    console.error('[Time Route] Error fetching updated entry:', err);
                    return res.status(500).json({ error: 'Entry updated but failed to retrieve updated data' });
                  }

                  console.log(`[Time Route] Entry ${entryId} edit completed successfully`);
                  return res.json({
                    message: 'Time entry updated successfully',
                    entry: updatedRow
                  });
                });
              });
            });
          } else {
            // No tasks to insert, just commit
            db.run('COMMIT', (commitErr) => {
              if (commitErr) {
                console.error('[Time Route] Error committing transaction:', commitErr);
                return res.status(500).json({ error: 'Failed to commit changes' });
              }

              // Fetch and return the updated entry
              db.get('SELECT * FROM time_entries WHERE entryId = ?', [entryId], (err, updatedRow) => {
                if (err) {
                  console.error('[Time Route] Error fetching updated entry:', err);
                  return res.status(500).json({ error: 'Entry updated but failed to retrieve updated data' });
                }

                console.log(`[Time Route] Entry ${entryId} edit completed successfully`);
                return res.json({
                  message: 'Time entry updated successfully',
                  entry: updatedRow
                });
              });
            });
          }
        });
      });
    });
  });
});





export default router;