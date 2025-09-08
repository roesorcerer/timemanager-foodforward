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
import AdminJS from 'adminjs';
import AdminJSExpress from '@adminjs/express';
import expressFormidable from 'express-formidable';
import { sequelize, User, Task, Time } from './models/index.js';
import AdminJSSequelize from '@adminjs/sequelize';
AdminJS.registerAdapter({ Database: AdminJSSequelize.Database, Resource: AdminJSSequelize.Resource });
// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Wait for database initialization
await sequelize.sync();

// Add a small delay to ensure the db.js initialization completes
await new Promise(resolve => setTimeout(resolve, 1000));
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
    console.log('Main Endpoint');
    res.send('Time Manager API is running');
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
});


const adminJs = new AdminJS({
  resources: [
    {
      resource: User,
      options: {
        navigation: 'Database',
        properties: {
          id: { isVisible: { list: true, edit: false, filter: true, show: true } },
          name: { isTitle: true },
          email: {},
          password: { type: 'password' },
          profilePic: {},
          role: {},
          max_hours: {},
          createdAt: { 
            isVisible: { list: true, edit: false, create: false, show: true, filter: true },
            isRequired: false
          },
          updatedAt: { 
            isVisible: { list: true, edit: false, create: false, show: true, filter: true },
            isRequired: false
          },
        },
        actions: {
          new: {
            before: async (request) => {
              const now = new Date().toISOString();
              request.payload.createdAt = now;
              request.payload.updatedAt = now;
              return request;
            }
          },
          edit: {
            before: async (request) => {
              request.payload.updatedAt = new Date().toISOString();
              return request;
            }
          }
        }
      },},
    {
      resource: Task,
      options: {
        navigation: 'Database',
        properties: {
          id: { isVisible: { list: true, edit: false, filter: true, show: true } },
          name: { isTitle: true },
          description: { type: 'richtext' },
        }
      },
      rootPath: '/admin',
      branding: {
        companyName: 'FoodForWard Admin',
        softwareBrothers: false,
      },
    },

    { resource: Time,
      options: {
        navigation: 'Database',
        properties: {
          id: { isVisible: { list: true, edit: false, filter: true, show: true } },
          userId: { reference: 'User' },
          taskId: { reference: 'Task' },
          date: { type: 'date' },
          hours: { type: 'number' },
          notes: { type: 'richtext' },
          createdAt: {
            isVisible: { list: true, edit: false, create: false, show: true, filter: true },
            isRequired: false
          },
          updatedAt: {
            isVisible: { list: true, edit: false, create: false, show: true, filter: true },  
            isRequired: false
          },
        },
        actions: {
          new: {
            before: async (request) => {
              const now = new Date().toISOString();
              request.payload.createdAt = now;
              request.payload.updatedAt = now;
              return request;
            } 
          },
          edit: {
            before: async (request) => {
              request.payload.updatedAt = new Date().toISOString();
              return request;
            } 
          }
        }
      },
    }
  ],
});

const adminRouter = AdminJSExpress.buildRouter(adminJs, undefined, undefined, {
  formidable: expressFormidable(),
});

app.use(adminJs.options.rootPath, adminRouter);