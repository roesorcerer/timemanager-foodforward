import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpecs } from './config/swagger.js';
import usersRoute from './routes/users.js';
import timesRoute from './routes/time.js';
import tasksRouter from './routes/tasks.js';
import managerRouter from './routes/manager.js';
import { sequelize, User, Task, Time } from './models/index.js';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from the root .env file
config({ path: resolve(__dirname, '../.env') });

// Create Express app
const app = express();
const port = process.env.PORT || 3000;

// Configure CORS - allow all origins
app.use(cors());

// Increase body-parser limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Wait for database initialization
try {
  await sequelize.sync();
  console.log('Database synced successfully!');
} catch (error) {
  console.error('Database sync failed:', error);
  process.exit(1);
}

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// Health check endpoint
app.get('/', (req, res) => {
  console.log('Health check endpoint hit');
  res.json({ 
    message: 'Time Manager API is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      users: '/api/users',
      tasks: '/api/tasks',
      time: '/api/time',
      manager: '/api/manager',
      docs: '/api-docs'
    }
  });
});

// Mount API routes
app.use('/api/users', usersRoute);
app.use('/api/time', timesRoute);
app.use('/api/tasks', tasksRouter);
app.use('/api/manager', managerRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ error: 'Something broke!', message: err.message });
});

// 404 handler
app.use((req, res) => {
  console.log('404 - Route not found:', req.method, req.originalUrl);
  res.status(404).json({ 
    error: 'Route not found',
    method: req.method,
    url: req.originalUrl,
    availableRoutes: [
      'GET /',
      'GET /api/users',
      'POST /api/users/verify',
      'GET /api/tasks',
      'GET /api-docs'
    ]
  });
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
  console.log(`🔍 Test endpoints:`);
  console.log(`   GET  http://localhost:${port}/api/users`);
  console.log(`   POST http://localhost:${port}/api/users/verify`);
});