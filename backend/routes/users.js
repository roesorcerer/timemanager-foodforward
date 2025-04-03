// routes/users.js
const express = require('express');
const router = express.Router();

// Define a route
router.get('/', (req, res) => {
    const dummyUser = [
        { id: 1, name: 'Alice'},
        { id : 2, name: 'Bob' },
    ];
   return res.json({
    message: "this is the user page",
    dummydata: dummyUser,
   })
});

router.get('/101', (req, res) => {
    res.send('this is user 101 route');// this gets executed when user visit http://localhost:3000/user/101
});

router.get('/102', (req, res) => {
    res.send('this is user 102 route');// this gets executed when user visit http://localhost:3000/user/102
});


// export the router module so that server.js file can use it
module.exports = router;