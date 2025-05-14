import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpecs } from './config/swagger.js';
import { networkInterfaces } from 'os';
import { app, db } from './db.js';
import usersRoute from './routes/users.js';
import timesRoute from './routes/time.js';
import tasksRouter from './routes/tasks.js';
import managerRouter from './routes/manager.js';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from the root .env file
config({ path: resolve(__dirname, '../.env') });

const port = process.env.PORT || 3000;

// Configure CORS allow all origins
app.use(cors());

// Increase body-parser limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// Health check endpoint

app.get('/', (req, res) => {
    res.send('API server is running');
  });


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

// Start server
app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
    console.log(`Swagger docs: http://localhost:${port}/api-docs`);
    console.log('Database initialized and ready');
});