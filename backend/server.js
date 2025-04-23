// fileName : server.js 
// Example using the http module
const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

// Enable CORS for all routes
app.use(cors({
  origin: ['http://localhost:8081', 'https://auth.expo.io'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send('<h1>Hello, Express.js Server!</h1>');
});


// Include route files
const usersRoute = require('./routes/users');
const timesRoute = require('./routes/time');
const tasksRouter = require('./routes/tasks');
const managerRouter = require('./routes/manager');

// Use routes
app.use('/users', usersRoute);
app.use('/time', timesRoute);
app.use('/tasks', tasksRouter);
app.use('/manager', managerRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error details:', {
    message: err.message,
    stack: err.stack,
    name: err.name
  });
  res.status(500).json({ 
    error: 'Something went wrong!',
    details: err.message,
    type: err.name
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  console.log('API URL:', process.env.API_URL || 'http://localhost:3000');
});