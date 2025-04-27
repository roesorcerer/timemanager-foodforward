// fileName : server.js 
// Example using the http module
const express = require('express');
const cors = require('cors');
const { networkInterfaces } = require('os');
const app = express();
const port = process.env.PORT || 3000;

// Get the actual IP address
const nets = networkInterfaces();
let ipAddress = null;
for (const name of Object.keys(nets)) {
  if (name.includes('WSL')) continue; // Skip WSL interfaces
  for (const net of nets[name]) {
    if (net.family === 'IPv4' && !net.internal) {
      ipAddress = net.address;
      break;
    }
  }
  if (ipAddress) break;
}

if (!ipAddress) {
  console.error('Could not find a valid IP address. Make sure you are connected to a network.');
  process.exit(1);
}

const apiUrl = `http://${ipAddress}:${port}`;

// Enable CORS for all routes
app.use(cors({
  origin: '*', // Allow all origins during development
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

// Mount routes with both /api and non-api prefixes
app.use('/api/users', usersRoute);
app.use('/users', usersRoute);
app.use('/api/time', timesRoute);
app.use('/time', timesRoute);
app.use('/api/tasks', tasksRouter);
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

app.listen(port, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${port}`);
  console.log(`API URL: ${apiUrl}`);
  console.log('\nTo connect from your mobile device:');
  console.log('1. Make sure your device is on the same network as this computer');
  console.log('2. Use this IP address in your mobile app:', ipAddress);
  console.log('3. The backend should be accessible at:', apiUrl);
});