import express from 'express';
import cors from 'cors';
import { networkInterfaces } from 'os';
import { app, db } from './db.js';
import { API_URL } from './config/env.js';

// Configure CORS
app.use(cors({
  origin: ['http://localhost:8081', 'http://localhost:19006', 'http://localhost:3000', `http://${API_URL}:3000`, `http://${API_URL}:8081`],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Increase body-parser limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/', (req, res) => {
    res.send('<h1>Hello, Express.js Server!</h1>');
});

// Include route files
import usersRoute from './routes/users.js';
import timesRoute from './routes/time.js';
import tasksRouter from './routes/tasks.js';
import managerRouter from './routes/manager.js';

// Mount routes
app.use('/api/users', usersRoute);
app.use('/api/time', timesRoute);
app.use('/api/tasks', tasksRouter);
app.use('/api/manager', managerRouter);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something broke!' });
});

const port = process.env.PORT || 3000;

// Start server
app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
    console.log('Database initialized and ready');
});