// fileName : server.js 
// Example using the http module
const express = require('express');
const cors = require('cors');
const app = express();



app.get('/', (req, res) => {
    res.send('<h1>Hello, Express.js Server!</h1>');
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());


// Include route files
const usersRoute = require('./routes/users');
const timesRoute = require('./routes/time');

// Use routes
app.use('/users', usersRoute);
app.use('/time', timesRoute);




const port = process.env.PORT || 3000; // You can use environment variables for port configuration

app.listen(3000, '0.0.0.0', () => {
    console.log('Server running on port 3000');
  });