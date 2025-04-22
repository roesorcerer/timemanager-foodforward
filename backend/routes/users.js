const express = require('express');
const router = express.Router();
const db = require('../db');
const admin = require('../firebaseAdmin');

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
      users: rows,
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
  const { id, name, email, profilePic, role } = req.body;
  if (!id || !name || !email) {
    return res.status(400).json({ error: 'Missing required fields (id, name, or email)' });
  }

  try {
    // Check if user already exists in Firebase
    let userRecord;
    try {
      userRecord = await admin.auth().getUserByEmail(email);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        // Create new Firebase user if they don't exist
        userRecord = await admin.auth().createUser({
          email,
          displayName: name,
          photoURL: profilePic || '',
        });
      } else {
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

    db.run(sql, [uid, name, email, profilePic || '', role || 'user', now, now], function (err) {
      if (err) {
        console.error('Error registering/updating user:', err);
        return res.status(500).json({ error: 'Failed to register/update user' });
      }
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
    console.error('Firebase Admin Error:', error.message);
    return res.status(500).json({ error: 'Firebase Admin user creation failed' });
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

// POST /users/verify-email - Check if a user's email is allowed to access the application
router.post('/verify-email', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Normalize the email (trim and lowercase)
  const normalizedEmail = email.trim().toLowerCase();
  console.log('Verifying email:', normalizedEmail);
  
  // Use a case-insensitive search using LOWER function for better compatibility
  const sql = 'SELECT * FROM users WHERE LOWER(email) = LOWER(?)';
  
  db.get(sql, [normalizedEmail], (err, row) => {
    if (err) {
      console.error(`Error verifying email ${normalizedEmail}:`, err);
      return res.status(500).json({ 
        error: 'Server error verifying user',
        details: err.message 
      });
    }
    
    if (!row) {
      console.log(`Email ${normalizedEmail} not found in database`);
      return res.status(404).json({ 
        allowed: false,
        message: 'Email not found in allowed users list'
      });
    }
    
    console.log(`Email ${normalizedEmail} verified successfully, role: ${row.role}`);
    return res.json({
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
});
// GET /users/debug-all - Debug endpoint to see all users
router.get('/debug-all', (req, res) => {
  console.log('Getting all users for debugging');
  
  db.all('SELECT id, name, email, LOWER(email) as normalized_email, role FROM users', [], (err, rows) => {
    if (err) {
      console.error('Error fetching all users:', err);
      return res.status(500).json({ error: 'Server error retrieving users' });
    }
    
    return res.json({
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

module.exports = router;
