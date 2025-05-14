// tasks.js - Task Management API Routes
// This file defines Express routes for managing tasks in the application

import express from 'express';
import { db } from '../db.js';

const router = express.Router();

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks
 *     description: Retrieve a list of all tasks from the database
 *     tags: [Tasks]
 *     responses:
 *       200:
 *         description: List of tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: All tasks
 *                 tasks:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get a single task
 *     description: Retrieve a specific task by its ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *       404:
 *         description: Task not found
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     description: Create a new task in the database
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - name
 *             properties:
 *               id:
 *                 type: string
 *                 description: Unique identifier for the task
 *               name:
 *                 type: string
 *                 description: Name of the task
 *               description:
 *                 type: string
 *                 description: Detailed description of the task
 *                 default: ""
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Task created successfully
 *                 taskId:
 *                   type: string
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Server error
 */
router.post('/', (req, res) => {
  const { id, name, description = '' } = req.body; // Extract data from request body with default empty description
  if (!id || !name) {                              // Validate required fields
    return res.status(400).json({ error: 'Missing required fields: id and name' }); // Return validation error
  }

  const sql = `
    INSERT INTO tasks (id, name, description)
    VALUES (?, ?, ?)
  `;
  
  db.run(sql, [id, name, description], function(err) {
    if (err) {
      console.error('Error creating task:', err);
      return res.status(500).json({ error: 'Failed to create task' });
    }
    return res.status(201).json({
      message: 'Task created successfully',
      taskId: id
    });
  });
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Update an existing task
 *     description: Update a task's information in the database
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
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
 *                 description: Updated name of the task
 *               description:
 *                 type: string
 *                 description: Updated description of the task
 *                 default: ""
 *     responses:
 *       200:
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Task updated successfully
 *                 task:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *       400:
 *         description: Missing required field
 *       404:
 *         description: Task not found
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     description: Remove a task from the database
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Task deleted successfully
 *       404:
 *         description: Task not found
 *       500:
 *         description: Server error
 */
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

export default router;