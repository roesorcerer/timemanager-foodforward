// routes/time.js
const express = require('express');
const router = express.Router();

// Define a route
router.get('/', (req, res) => {
    const now = new Date().toISOString();
    // Return JSON with current time and/or any other info you need
    return res.json({ 
      message: 'This is the time route',
      currentTime: now 
    });
});

router.get('/101', (req, res) => {
    res.send('this is time 101 route');// this gets executed when user visit http://localhost:3000/time/101
});

router.get('/102', (req, res) => {
    res.send('this is time 102 route');// this gets executed when user visit http://localhost:3000/time/102
});

// export the router module so that server.js file can use it
module.exports = router;