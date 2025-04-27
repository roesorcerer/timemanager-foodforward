// fileName : server.js 
// Example using the http module
const express = require('express');
const cors = require('cors');
const { networkInterfaces } = require('os');
const app = express();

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

const port = process.env.PORT || 3000; // You can use environment variables for port configuration

app.listen(3000, '0.0.0.0', () => {
    console.log('Server running on port 3000');
  });