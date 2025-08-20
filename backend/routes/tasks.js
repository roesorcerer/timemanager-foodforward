// Tasks routes - for fetching available tasks
import express from 'express';
import { db } from '../db.js';

const router = express.Router();

// Get all tasks
router.get('/', (req, res) => {
  console.log('[Tasks Route] Fetching all tasks');
  
  const sql = `
    SELECT 
      id,
      name,
      description
    FROM tasks 
    ORDER BY name ASC
  `;
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('[Tasks Route] Error fetching tasks:', err);
      return res.status(500).json({ error: 'Server error retrieving tasks' });
    }
    
    console.log(`[Tasks Route] Found ${rows.length} tasks`);
    return res.json(rows); // Return tasks directly as array
  });
});

export default router;
