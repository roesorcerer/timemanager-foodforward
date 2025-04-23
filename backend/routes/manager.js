// manager.js - Employee Management API Routes
// This file defines Express routes for managing employee data in the application

const express = require('express');                // Import Express framework
const router = express.Router();                   // Create a router instance
const db = require('../db');                       // Import database connection

// GET /employees - Retrieve all employees from the database
// Returns a JSON list of all employee records with basic information
router.get('/employees', (req, res) => {
  const sql = 'SELECT id, name, email, role, profilePic FROM users';  // SQL query to get employee data
  db.all(sql, [], (err, rows) => {                 // Execute query and retrieve all matching rows
    if (err) {
      console.error('Error fetching employees:', err);  // Log error for debugging
      return res.status(500).json({ error: 'Server error retrieving employees' });  // Return error response
    }
    return res.json({
      employees: rows                              // Return employees array in response
    });
  });
});

// POST /employees - Add a new employee to the database
// Requires name and email in request body, role and profilePic are optional
router.post('/employees', (req, res) => {
  const { name, email, role, profilePic } = req.body;   // Extract data from request body
  if (!name || !email) {                           // Validate required fields
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const { v4: uuidv4 } = require('uuid');
  const id = uuidv4(); // Generate unique user ID

  const now = new Date().toISOString();            // Get current timestamp for created/updated fields
  const sql = `
    INSERT INTO users (id, name, email, role, profilePic, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;                                              // SQL query with parameterized values for security
 
  db.run(sql, [id, name, email, role || 'user', profilePic || '', now, now], function(err) {
    // Default role to 'user' and profilePic to empty string if not provided
    if (err) {
      console.error('Error adding employee:', err);  // Log error for debugging
      return res.status(500).json({ error: 'Failed to add employee' });  // Return error response
    }
    return res.status(201).json({                  // Return success with 201 Created status
      message: 'Employee added successfully',
      employeeId: id                  
    });
  });
});

// PUT /employees/:id - Update an existing employee's information
// Requires employee ID in URL params and updated data in request body
router.put('/employees/:id', async (req, res) => {
  const { name, email, role } = req.body;          // Extract data from request body
  const employeeId = req.params.id;                // Get employee ID from URL params

  if (!name || !email) {                           // Validate required fields
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const now = new Date().toISOString();            // Get current timestamp for updated field
  const sql = `
    UPDATE users
    SET name = ?,
        email = ?,
        role = ?,
        updatedAt = ?
    WHERE id = ?
  `;                                              // SQL query with parameterized values

  try {
    // Convert callback-based db.run to Promise to use async/await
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

    if (!updatedUser) {                            // Check if employee exists
      return res.status(404).json({ error: 'Employee not found' });
    }

    return res.json({                              // Return success with updated user data
      message: 'Employee updated successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('Error updating employee:', err);  // Log error for debugging
    return res.status(500).json({ error: 'Failed to update employee' });  // Return error response
  }
});

// DELETE /employees/:id - Remove an employee from the database
// Requires employee ID in URL params
router.delete('/employees/:id', (req, res) => {
  const employeeId = req.params.id;                // Get employee ID from URL params
  const sql = 'DELETE FROM users WHERE id = ?';    // SQL query with parameterized value

  db.run(sql, [employeeId], function(err) {
    if (err) {
      console.error('Error deleting employee:', err);  // Log error for debugging
      return res.status(500).json({ error: 'Failed to delete employee' });  // Return error response
    }
    if (this.changes === 0) {                      // Check if any rows were affected by the delete
      return res.status(404).json({ error: 'Employee not found' });  // Return not found if no rows changed
    }
    return res.json({ message: 'Employee deleted successfully' });  // Return success response
  });
});

module.exports = router;                           // Export the router for use in the main app