// Tasks routes - for fetching available tasks
import express from 'express';
import { db } from '../db.js';
import { sequelize, Task } from '../models/index.js';
await sequelize.sync();
const router = express.Router();

// Get all tasks
router.get('/', async (req, res) => {
  const tasks = await Task.findAll();
  res.json(tasks);
  });

export default router;
