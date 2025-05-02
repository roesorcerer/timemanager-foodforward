const express = require('express');
const app = express();
const timeRoutes = require('./routes/time');
const managerRoutes = require('./routes/manager');
const taskRoutes = require('./routes/tasks');
// ... other imports

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Register routes
app.use('/time', timeRoutes);
app.use('/manager', managerRoutes);
app.use('/tasks', taskRoutes);
app.use('/users', userRoutes);

// Basic error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

module.exports = app; 