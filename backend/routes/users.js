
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
router.post('/register', (req, res) => {
  const { id, name, email, profilePic, role } = req.body;
  if (!id || !name || !email) {
    return res.status(400).json({ error: 'Missing required fields (id, name, or email)' });
  }
  try {
    // Create Firebase Auth user
    const userRecord =  admin.auth().createUser({
      email,
      password,
      displayName: name,
      photoURL: profilePic || '',
    });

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
      return res.status(201).json({ message: 'User registered/updated successfully' });

});
} catch (error) {
  console.error('Firebase Admin Error:', error.message);
  return res.status(500).json({ error: 'Firebase Admin user creation failed' });
}
});

module.exports = router;
