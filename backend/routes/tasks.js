// tasks.js - Task Management API Routes
// This file defines Express routes for managing tasks in the application

const express = require('express');                // Import Express framework
const router = express.Router();                   // Create a router instance
const db = require('../db');                       // Import database connection module

// GET all tasks
// Route: GET /tasks
// This endpoint retrieves all tasks from the database and returns them as a JSON array
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM tasks';               // SQL query to fetch all tasks
  db.all(sql, [], (err, rows) => {                 // Execute query and retrieve all matching rows
    if (err) {
      console.error('Error fetching tasks:', err); // Log error details for debugging
      return res.status(500).json({ error: 'Server error retrieving tasks' }); // Return error response
    }
    return res.json({                              // Return success response
      message: 'All tasks',
      tasks: rows                                  // Array of all task objects
    });
  });
});

// GET a single task by id
// Route: GET /tasks/:id
// This endpoint retrieves a specific task by its ID
router.get('/:id', (req, res) => {
  const taskId = req.params.id;                    // Extract task ID from URL parameters
  const sql = 'SELECT * FROM tasks WHERE id = ?';  // SQL query with parameterized query for security
  db.get(sql, [taskId], (err, row) => {            // Execute query to get a single row
    if (err) {
      console.error(`Error fetching task with id ${taskId}:`, err); // Log error details
      return res.status(500).json({ error: 'Server error retrieving task' }); // Return error response
    }
    if (!row) {                                    // If no task found with the given ID
      return res.status(404).json({ error: 'Task not found' }); // Return 404 Not Found
    }
    return res.json(row);                          // Return the task object
  });
});

// CREATE a new task
// Route: POST /tasks
// This endpoint creates a new task in the database
router.post('/', (req, res) => {
  const { id, name, description = '' } = req.body; // Extract data from request body with default empty description
  if (!id || !name) {                              // Validate required fields
    return res.status(400).json({ error: 'Missing required fields: id and name' }); // Return validation error
  }

  const now = new Date().toISOString();            // Get current timestamp (not actually used in this route)
  const sql = `
    INSERT INTO tasks (id, name, description)
    VALUES (?, ?, ?)
  `;                                              // SQL query with parameterized values for security
  db.run(sql, [id, name, description], function(err) { // Execute query to insert new task
    if (err) {
      console.error('Error creating task:', err);  // Log error details
      return res.status(500).json({ error: 'Failed to create task' }); // Return error response
    }
    return res.status(201).json({                  // Return 201 Created status code
      message: 'Task created successfully',
      task: { id, name, description }              // Return the newly created task object
    });
  });
});

// UPDATE an existing task
// Route: PUT /tasks/:id
// This endpoint updates an existing task in the database
router.put('/:id', (req, res) => {
  const taskId = req.params.id;                    // Extract task ID from URL parameters
  const { name, description = '' } = req.body;     // Extract data from request body with default empty description
  if (!name) {                                     // Validate required field
    return res.status(400).json({ error: 'Missing required field: name' }); // Return validation error
  }

  const sql = `
    UPDATE tasks
    SET name = ?, description = ?
    WHERE id = ?
  `;                                              // SQL query with parameterized values
  db.run(sql, [name, description, taskId], function(err) { // Execute query to update task
    if (err) {
      console.error(`Error updating task ${taskId}:`, err); // Log error details
      return res.status(500).json({ error: 'Failed to update task' }); // Return error response
    }
    if (this.changes === 0) {                      // If no rows were updated (task not found)
      return res.status(404).json({ error: 'Task not found' }); // Return 404 Not Found
    }
    return res.json({                              // Return success response
      message: 'Task updated successfully',
      task: { id: taskId, name, description }      // Return the updated task object
    });
  });
});

// DELETE a task
// Route: DELETE /tasks/:id
// This endpoint removes a task from the database
router.delete('/:id', (req, res) => {
  const taskId = req.params.id;                    // Extract task ID from URL parameters
  const sql = 'DELETE FROM tasks WHERE id = ?';    // SQL query with parameterized value
  db.run(sql, [taskId], function(err) {            // Execute query to delete task
    if (err) {
      console.error(`Error deleting task ${taskId}:`, err); // Log error details
      return res.status(500).json({ error: 'Failed to delete task' }); // Return error response
    }
    if (this.changes === 0) {                      // If no rows were deleted (task not found)
      return res.status(404).json({ error: 'Task not found' }); // Return 404 Not Found
    }
    return res.json({ message: 'Task deleted successfully' }); // Return success response
  });
});

module.exports = router;                           // Export the router for use in the main app