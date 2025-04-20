// fileName : server.js 
// Example using the http module
const express = require('express');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.get('/', (req, res) => {
    res.send('<h1>Hello, Express.js Server!</h1>');
});


// Include route files
const usersRoute = require('./routes/users');
const timesRoute = require('./routes/time');
const tasksRouter = require('./routes/tasks');

// Use routes
app.use('/users', usersRoute);
app.use('/time', timesRoute);
app.use('/tasks', tasksRouter);




const port = process.env.PORT || 3000; 

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
  });