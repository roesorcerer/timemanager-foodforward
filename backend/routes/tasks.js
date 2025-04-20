const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all tasks
// GET /tasks
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM tasks';
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching tasks:', err);
      return res.status(500).json({ error: 'Server error retrieving tasks' });
    }
    return res.json({
      message: 'All tasks',
      tasks: rows
    });
  });
});

// GET a single task by id
// GET /tasks/:id
router.get('/:id', (req, res) => {
  const taskId = req.params.id;
  const sql = 'SELECT * FROM tasks WHERE id = ?';
  db.get(sql, [taskId], (err, row) => {
    if (err) {
      console.error(`Error fetching task with id ${taskId}:`, err);
      return res.status(500).json({ error: 'Server error retrieving task' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json(row);
  });
});

// CREATE a new task
// POST /tasks
router.post('/', (req, res) => {
  const { id, name, description = '' } = req.body;
  if (!id || !name) {
    return res.status(400).json({ error: 'Missing required fields: id and name' });
  }

  const now = new Date().toISOString();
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
      task: { id, name, description }
    });
  });
});

// UPDATE an existing task
// PUT /tasks/:id
router.put('/:id', (req, res) => {
  const taskId = req.params.id;
  const { name, description = '' } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Missing required field: name' });
  }

  const sql = `
    UPDATE tasks
    SET name = ?, description = ?
    WHERE id = ?
  `;
  db.run(sql, [name, description, taskId], function(err) {
    if (err) {
      console.error(`Error updating task ${taskId}:`, err);
      return res.status(500).json({ error: 'Failed to update task' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json({
      message: 'Task updated successfully',
      task: { id: taskId, name, description }
    });
  });
});

// DELETE a task
// DELETE /tasks/:id
router.delete('/:id', (req, res) => {
  const taskId = req.params.id;
  const sql = 'DELETE FROM tasks WHERE id = ?';
  db.run(sql, [taskId], function(err) {
    if (err) {
      console.error(`Error deleting task ${taskId}:`, err);
      return res.status(500).json({ error: 'Failed to delete task' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json({ message: 'Task deleted successfully' });
  });
});

module.exports = router;
