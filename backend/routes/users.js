import express from 'express';
import { db } from '../db.js';
import admin from '../firebaseAdmin.js';

const router = express.Router();

// GET all users from SQLite table "users"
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

// POST /users/register - Create or update (register) a user record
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

// GET /users/verify/:id - Check if a user is allowed to access the application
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

// POST /users/verify - Check if a user's email is allowed to access the application
router.post('/verify', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Received verification request for email:', email);

    if (!email) {
      return res.status(400).json({ 
        allowed: false, 
        message: 'Email is required' 
      });
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Try SQLite first
    const sql = 'SELECT * FROM users WHERE LOWER(email) = LOWER(?)';
    db.get(sql, [normalizedEmail], async (err, row) => {
      if (err) {
        console.error('SQLite error verifying user:', err);
        // If SQLite fails, try Firestore
        try {
          const user = await admin.firestore().collection('users')
            .where('email', '==', normalizedEmail)
            .get();

          if (user.empty) {
            console.log('User not found in Firestore:', normalizedEmail);
            return res.status(404).json({ 
              allowed: false, 
              message: 'User not found' 
            });
          }

          const userData = user.docs[0].data();
          console.log('User found in Firestore:', userData);
          return res.json({
            allowed: true,
            role: userData.role,
            user: {
              id: user.docs[0].id,
              name: userData.name,
              email: userData.email,
              role: userData.role,
              profilePic: userData.profilePic
            }
          });
        } catch (firestoreError) {
          console.error('Firestore error verifying user:', firestoreError);
          return res.status(500).json({ 
            allowed: false, 
            message: 'Internal server error',
            error: firestoreError.message 
          });
        }
      }
      
      if (!row) {
        console.log('User not found in SQLite:', normalizedEmail);
        return res.status(404).json({ 
          allowed: false, 
          message: 'User not found' 
        });
      }

      console.log('User found in SQLite:', row);
      res.json({
        allowed: true,
        role: row.role,
        user: {
          id: row.id,
          name: row.name,
          email: row.email,
          role: row.role,
          profilePic: row.profilePic
        }
      });
    });
  } catch (error) {
    console.error('Error verifying user:', error);
    res.status(500).json({ 
      allowed: false, 
      message: 'Internal server error',
      error: error.message 
    });
  }
});

// GET /users/debug-all - Debug endpoint to see all users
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

// GET /users/debug-email/:email - Debug endpoint for email verification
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

// PUT /users/:id - Update a user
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

// PUT /users/:userId/max-hours - Update a user's max hours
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

// PUT update user's name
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

// PUT update user's profile picture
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

// PUT /users/:id/profile-pic - Update a user's profile picture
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


