import express from 'express';
import { db } from '../db.js';
import admin from '../firebaseAdmin.js';

const router = express.Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Retrieve all users
 *     description: Get a list of all users in the system
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Successfully retrieved users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       role:
 *                         type: string
 *       500:
 *         description: Server error
 */
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM users';
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Server error retrieving users' });
    }
    return res.json({
      message: "All users",
      users: rows
    });
  });
});
/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     description: Retrieve a specific user's details by their ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 role:
 *                   type: string
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get('/:id', (req, res) => {
  const userId = req.params.id;
  const sql = 'SELECT * FROM users WHERE id = ?';
  db.get(sql, [userId], (err, row) => {
    if (err) {
      console.error(`Error fetching user with id ${userId}:`, err);
      return res.status(500).json({ error: 'Server error retrieving user' });
    }
    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(row);
  });
});

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Register or update a user
 *     description: Register a new user or update an existing user's information
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *                 description: User's full name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *               profilePic:
 *                 type: string
 *                 description: URL to user's profile picture
 *               role:
 *                 type: string
 *                 description: User's role in the system
 *     responses:
 *       201:
 *         description: User successfully registered or updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Server error
 */
router.post('/register', async (req, res) => {
  console.log('=== Starting user registration ===');
  console.log('Request body:', req.body);
  const { name, email, profilePic, role } = req.body;
  
  if (!name || !email) {
    console.log('Missing required fields:', { name, email });
    return res.status(400).json({ 
      error: 'Missing required fields',
      details: !name ? 'Name is required' : 'Email is required'
    });
  }

  try {
    // Check if user already exists in Firebase
    let userRecord;
    try {
      console.log('Attempting to get user from Firebase:', email);
      userRecord = await admin.auth().getUserByEmail(email);
      console.log('Existing user found in Firebase:', userRecord.uid);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        console.log('User not found in Firebase, creating new user');
        try {
          // Create user without photoURL if not provided or empty
          const createUserData = {
            email,
            displayName: name
          };
          // Only add photoURL if it's a valid URL
          if (profilePic && profilePic.trim() !== '') {
            createUserData.photoURL = profilePic;
          }
          
          userRecord = await admin.auth().createUser(createUserData);
          console.log('Successfully created new Firebase user:', userRecord.uid);
        } catch (createError) {
          console.error('Error creating Firebase user:', {
            code: createError.code,
            message: createError.message,
            stack: createError.stack
          });
          throw createError;
        }
      } else {
        console.error('Firebase error:', {
          code: error.code,
          message: error.message,
          stack: error.stack
        });
        throw error;
      }
    }

    const uid = userRecord.uid;
    const now = new Date().toISOString();
    const sql = `
      INSERT INTO users (id, name, email, profilePic, role, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        email = excluded.email,
        profilePic = excluded.profilePic,
        role = excluded.role,
        updatedAt = excluded.updatedAt
    `;

    console.log('Executing SQL with values:', {
      uid,
      name,
      email,
      profilePic: profilePic || null,
      role: role || 'user',
      now
    });
    
    db.run(sql, [uid, name, email, profilePic || null, role || 'user', now, now], function (err) {
      if (err) {
        console.error('SQL Error:', {
          message: err.message,
          stack: err.stack,
          code: err.code
        });
        return res.status(500).json({ 
          error: 'Failed to register/update user',
          details: err.message
        });
      }
      console.log('User successfully registered in database');
      return res.status(201).json({ 
        message: 'User registered/updated successfully',
        user: {
          id: uid,
          name,
          email,
          role: role || 'user'
        }
      });
    });
  } catch (error) {
    console.error('Registration error:', {
      code: error.code,
      message: error.message,
      stack: error.stack
    });
    return res.status(500).json({ 
      error: 'Registration failed',
      details: error.message,
      code: error.code
    });
  }
});

/**
 * @swagger
 * /api/users/verify/{id}:
 *   get:
 *     summary: Verify user by ID
 *     description: Check if a user exists and is allowed to access the system
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to verify
 *     responses:
 *       200:
 *         description: User verification successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 allowed:
 *                   type: boolean
 *                 role:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get('/verify/:id', (req, res) => {
  const userId = req.params.id;
  console.log('Verifying user:', userId);
  
  const sql = 'SELECT * FROM users WHERE id = ?';
  
  db.get(sql, [userId], (err, row) => {
    if (err) {
      console.error(`Error verifying user with id ${userId}:`, err);
      return res.status(500).json({ 
        error: 'Server error verifying user',
        details: err.message 
      });
    }
    
    if (!row) {
      console.log(`User ${userId} not found in database`);
      return res.status(404).json({ 
        allowed: false,
        message: 'User not found in allowed users list'
      });
    }
    
    console.log(`User ${userId} verified successfully, role: ${row.role}`);
    return res.json({
      allowed: true,
      role: row.role,
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role
      }
    });
  });
});

/**
 * @swagger
 * /api/users/verify:
 *   post:
 *     summary: Verify user's email
 *     description: Check if a user exists in the system by their email address
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address to verify
 *     responses:
 *       200:
 *         description: User verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 allowed:
 *                   type: boolean
 *                 role:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                     profilePic:
 *                       type: string
 *       400:
 *         description: Missing email
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.post('/verify', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Received verification request for email:', email);

    if (!email) {
      console.log('Email is required');
      return res.status(400).json({ 
        allowed: false, 
        message: 'Email is required' 
      });
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    console.log('Normalized email:', normalizedEmail);

    // Try SQLite first
    const sql = 'SELECT * FROM users WHERE LOWER(email) = LOWER(?)';
    console.log('Executing SQL query:', sql, 'with email:', normalizedEmail);
    
    db.get(sql, [normalizedEmail], async (err, row) => {
      if (err) {
        console.error('SQLite error verifying user:', err);
        return res.status(500).json({ 
          allowed: false, 
          message: 'Database error',
          error: err.message 
        });
      }
      
      if (!row) {
        console.log('User not found in SQLite:', normalizedEmail);
        return res.status(404).json({ 
          allowed: false, 
          message: 'User not found' 
        });
      }

      console.log('User found in SQLite:', row);
      return res.json({
        allowed: true,
        role: row.role || 'user',
        user: {
          id: row.id,
          name: row.name,
          email: row.email,
          role: row.role || 'user',
          profilePic: row.profilePic
        }
      });
    });
  } catch (error) {
    console.error('Error verifying user:', error);
    return res.status(500).json({ 
      allowed: false, 
      message: 'Internal server error',
      error: error.message 
    });
  }
});

/**
 * @swagger
 * /api/users/debug-all:
 *   get:
 *     summary: Retrieve all users for debugging
 *     description: Get detailed information about all users in the system (debug endpoint)
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Debug info retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 userCount:
 *                   type: number
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       normalized_email:
 *                         type: string
 *                       role:
 *                         type: string
 *       500:
 *         description: Server error
 */
router.get('/debug-all', (req, res) => {
  console.log('Debug-all endpoint hit');
  console.log('Request headers:', req.headers);
  
  db.all('SELECT id, name, email, LOWER(email) as normalized_email, role FROM users', [], (err, rows) => {
    if (err) {
      console.error('Error in debug-all:', err);
      return res.status(500).json({ 
        error: 'Server error retrieving users',
        details: err.message 
      });
    }
    
    console.log('Debug-all query results:', rows);
    
    if (!rows || rows.length === 0) {
      console.log('No users found in database');
      return res.json({
        message: "No users found in database",
        userCount: 0,
        users: []
      });
    }
    
    return res.json({
      message: "Users retrieved successfully",
      userCount: rows.length,
      users: rows
    });
  });
});

/**
 * @swagger
 * /api/users/debug-email/{email}:
 *   get:
 *     summary: Debug email verification
 *     description: Get detailed debug information about email verification process
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: Email address to debug
 *     responses:
 *       200:
 *         description: Debug info retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 all_users:
 *                   type: array
 *                   items:
 *                     type: object
 *                 matched_user:
 *                   type: object
 *                 email_to_debug:
 *                   type: string
 *       500:
 *         description: Server error
 */
router.get('/debug-email/:email', (req, res) => {
  const emailToDebug = req.params.email.trim().toLowerCase();
  
  console.log('Debugging email verification for:', emailToDebug);
  
  // First, get all users to check
  db.all('SELECT id, email, LOWER(email) as normalized_email, role FROM users', [], (err, allUsers) => {
    if (err) {
      console.error('Error fetching users for debug:', err);
      return res.status(500).json({ error: 'Server error retrieving users' });
    }
    
    // Try the verification query
    const sql = 'SELECT * FROM users WHERE LOWER(email) = LOWER(?)';
    
    db.get(sql, [emailToDebug], (err, matchedUser) => {
      if (err) {
        console.error(`Error in debug query for ${emailToDebug}:`, err);
        return res.status(500).json({ error: 'Server error in debug query' });
      }
      
      // Return detailed debug info
      return res.json({
        message: "Debug info for email verification",
        all_users: allUsers,
        matched_user: matchedUser,
        email_to_debug: emailToDebug
      });
    });
  });
});

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user by ID
 *     description: Update an existing user's information
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               role:
 *                 type: string
 *               profilePic:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put('/:id', async (req, res) => {
  console.log('=== Starting user update ===');
  const userId = req.params.id;
  const updateData = req.body;
  console.log('Update request:', { userId, updateData });

  try {
    // First update in Firebase if needed
    if (updateData.email || updateData.password || updateData.displayName) {
      try {
        const firebaseUpdateData = {};
        if (updateData.email) firebaseUpdateData.email = updateData.email;
        if (updateData.password) firebaseUpdateData.password = updateData.password;
        if (updateData.name) firebaseUpdateData.displayName = updateData.name;

        console.log('Updating Firebase user:', { userId, firebaseUpdateData });
        await admin.auth().updateUser(userId, firebaseUpdateData);
      } catch (error) {
        console.error('Firebase update error:', error);
        return res.status(500).json({
          error: 'Failed to update Firebase user',
          details: error.message
        });
      }
    }

    // Then update in local database
    const now = new Date().toISOString();
    const updates = [];
    const values = [];
    
    if (updateData.name) {
      updates.push('name = ?');
      values.push(updateData.name);
    }
    if (updateData.email) {
      updates.push('email = ?');
      values.push(updateData.email);
    }
    if (updateData.role) {
      updates.push('role = ?');
      values.push(updateData.role);
    }
    if (updateData.profilePic !== undefined) {
      updates.push('profilePic = ?');
      values.push(updateData.profilePic || null);
    }

    if (updateData.max_hours !== undefined) {
      updates.push('max_hours = ?');
      values.push(updateData.max_hours);
    }
    
    updates.push('updatedAt = ?');
    values.push(now);
    
    // Add userId at the end for WHERE clause
    values.push(userId);

    const sql = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = ?
    `;

    console.log('Executing SQL update:', { sql, values });

    db.run(sql, values, function(err) {
      if (err) {
        console.error('Database update error:', err);
        return res.status(500).json({
          error: 'Failed to update user in database',
          details: err.message
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          error: 'User not found'
        });
      }

      // Get updated user data
      db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) {
          console.error('Error fetching updated user:', err);
          return res.status(500).json({
            error: 'Failed to fetch updated user',
            details: err.message
          });
        }

        console.log('User successfully updated');
        res.json({
          message: 'User updated successfully',
          user
        });
      });
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({
      error: 'Update failed',
      details: error.message
    });
  }
});

/**
 * @swagger
 * /api/users/{userId}/max-hours:
 *   put:
 *     summary: Update user's maximum hours
 *     description: Set the maximum number of hours a user can work
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - max_hours
 *             properties:
 *               max_hours:
 *                 type: number
 *                 description: Maximum number of hours allowed
 *     responses:
 *       200:
 *         description: Max hours updated successfully
 *       400:
 *         description: Invalid max hours value
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put('/:userId/max-hours', (req, res) => {
  const userId = req.params.userId;
  const { max_hours } = req.body;

  if (!max_hours || typeof max_hours !== 'number' || max_hours <= 0) {
    return res.status(400).json({ error: 'Invalid max hours value' });
  }

  const sql = `
    UPDATE users 
    SET max_hours = ?, 
        updatedAt = datetime('now')
    WHERE id = ?
  `;

  db.run(sql, [max_hours, userId], function(err) {
    if (err) {
      console.error('Error updating max hours:', err);
      return res.status(500).json({ error: 'Failed to update max hours' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'Max hours updated successfully' });
  });
});

/**
 * @swagger
 * /api/users/{userId}/name:
 *   put:
 *     summary: Update user's name
 *     description: Update a user's display name
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: New display name
 *     responses:
 *       200:
 *         description: Name updated successfully
 *       400:
 *         description: Invalid name
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put('/:userId/name', (req, res) => {
  const { userId } = req.params;
  const { name } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Name is required and must be a string' });
  }

  const sql = 'UPDATE users SET name = ? WHERE id = ?';
  db.run(sql, [name, userId], function(err) {
    if (err) {
      console.error('Error updating user name:', err);
      return res.status(500).json({ error: 'Server error updating name' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ message: 'Name updated successfully' });
  });
});

/**
 * @swagger
 * /api/users/{userId}/profile-pic:
 *   put:
 *     summary: Update user's profile picture
 *     description: Update a user's profile picture URL
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - profilePic
 *             properties:
 *               profilePic:
 *                 type: string
 *                 description: Base64 encoded image data URL
 *     responses:
 *       200:
 *         description: Profile picture updated successfully
 *       400:
 *         description: Invalid image format
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put('/:userId/profile-pic', (req, res) => {
  const { userId } = req.params;
  const { profilePic } = req.body;

  if (!profilePic || typeof profilePic !== 'string') {
    return res.status(400).json({ error: 'Profile picture data is required' });
  }

  // Validate that it's a base64 string
  if (!profilePic.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Invalid image format' });
  }

  const sql = 'UPDATE users SET profilePic = ? WHERE id = ?';
  db.run(sql, [profilePic, userId], function(err) {
    if (err) {
      console.error('Error updating profile picture:', err);
      return res.status(500).json({ error: 'Server error updating profile picture' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ message: 'Profile picture updated successfully' });
  });
});

/**
 * @swagger
 * /api/users/{id}/profile-pic:
 *   put:
 *     summary: Update user's profile picture (alternative endpoint)
 *     description: Update a user's profile picture URL using user ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - profilePic
 *             properties:
 *               profilePic:
 *                 type: string
 *                 description: Profile picture URL
 *     responses:
 *       200:
 *         description: Profile picture updated successfully
 *       400:
 *         description: Profile picture is required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put('/:id/profile-pic', (req, res) => {
  const userId = req.params.id;
  const { profilePic } = req.body;

  if (!profilePic) {
    return res.status(400).json({ error: 'Profile picture is required' });
  }

  const sql = `
    UPDATE users 
    SET profilePic = ?, 
        updatedAt = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(sql, [profilePic, userId], function(err) {
    if (err) {
      console.error(`Error updating profile picture for user ${userId}:`, err);
      return res.status(500).json({ error: 'Server error updating profile picture' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ message: 'Profile picture updated successfully' });
  });
});

export default router;


