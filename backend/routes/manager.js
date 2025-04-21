const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all employees
router.get('/employees', (req, res) => {
  const sql = 'SELECT id, name, email, role, profilePic FROM users';
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching employees:', err);
      return res.status(500).json({ error: 'Server error retrieving employees' });
    }
    return res.json({
      employees: rows
    });
  });
});

// Add new employee
router.post('/employees', (req, res) => {
  const { name, email, role, profilePic } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const now = new Date().toISOString();
  const sql = `
    INSERT INTO users (name, email, role, profilePic, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  db.run(sql, [name, email, role || 'user', profilePic || '', now, now], function(err) {
    if (err) {
      console.error('Error adding employee:', err);
      return res.status(500).json({ error: 'Failed to add employee' });
    }
    return res.status(201).json({ 
      message: 'Employee added successfully',
      employeeId: this.lastID 
    });
  });
});

// Update employee
router.put('/employees/:id', async (req, res) => {
  const { name, email, role } = req.body;
  const employeeId = req.params.id;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const now = new Date().toISOString();
  const sql = `
    UPDATE users 
    SET name = ?, 
        email = ?, 
        role = ?, 
        updatedAt = ?
    WHERE id = ?
  `;

  try {
    await new Promise((resolve, reject) => {
      db.run(sql, [name, email, role, now, employeeId], function(err) {
        if (err) reject(err);
        else resolve(this);
      });
    });

    // Fetch the updated user to return in response
    const updatedUser = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [employeeId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!updatedUser) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    return res.json({ 
      message: 'Employee updated successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('Error updating employee:', err);
    return res.status(500).json({ error: 'Failed to update employee' });
  }
});

// Delete employee
router.delete('/employees/:id', (req, res) => {
  const employeeId = req.params.id;
  const sql = 'DELETE FROM users WHERE id = ?';

  db.run(sql, [employeeId], function(err) {
    if (err) {
      console.error('Error deleting employee:', err);
      return res.status(500).json({ error: 'Failed to delete employee' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    return res.json({ message: 'Employee deleted successfully' });
  });
});

module.exports = router;
