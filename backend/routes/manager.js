// manager.js - Employee Management API Routes
// This file defines Express routes for managing employee data in the application

import express from 'express';
import { db } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

/**
 * @swagger
 * /api/manager/employees:
 *   get:
 *     summary: Get all employees
 *     description: Retrieve a list of all employees with their basic information
 *     tags: [Manager]
 *     responses:
 *       200:
 *         description: List of employees retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 employees:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         description: Unique identifier for the employee
 *                       name:
 *                         type: string
 *                         description: Employee's full name
 *                       email:
 *                         type: string
 *                         format: email
 *                         description: Employee's email address
 *                       role:
 *                         type: string
 *                         description: Employee's role in the system
 *                       profilePic:
 *                         type: string
 *                         description: URL to employee's profile picture
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/manager/employees:
 *   post:
 *     summary: Add a new employee
 *     description: Create a new employee record in the database
 *     tags: [Manager]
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
 *                 description: Employee's full name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Employee's email address
 *               role:
 *                 type: string
 *                 description: Employee's role in the system
 *                 default: user
 *               profilePic:
 *                 type: string
 *                 description: URL to employee's profile picture
 *                 default: ""
 *     responses:
 *       201:
 *         description: Employee added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Employee added successfully
 *                 employeeId:
 *                   type: string
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Server error
 */
router.post('/employees', (req, res) => {
  const { name, email, role, profilePic } = req.body;   // Extract data from request body
  if (!name || !email) {                           // Validate required fields
    return res.status(400).json({ error: 'Name and email are required' });
  }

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

/**
 * @swagger
 * /api/manager/employees/{id}:
 *   put:
 *     summary: Update an employee
 *     description: Update an existing employee's information
 *     tags: [Manager]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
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
 *                 description: Updated employee name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Updated employee email
 *               role:
 *                 type: string
 *                 description: Updated employee role
 *     responses:
 *       200:
 *         description: Employee updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Employee updated successfully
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
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/manager/employees/{id}:
 *   delete:
 *     summary: Delete an employee
 *     description: Remove an employee from the database
 *     tags: [Manager]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Employee deleted successfully
 *       404:
 *         description: Employee not found
 *       500:
 *         description: Server error
 */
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

export default router;