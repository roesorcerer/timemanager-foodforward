// routes/users.js
const express = require('express');
const router = express.Router();

const dummyUsers = [
    {
      id: 'u4plnAEc2VP3L2gzKQhIBlmgIvv1', //uuid dummy data for now
      name: 'Alice Johnson',
      profilePic: 'https://i.pravatar.cc/150?img=47', 
      email: 'alice@example.com',
      role: 'Designer',
    },
    {
      id: '2',
      name: 'Bob Smith',
      profilePic: 'https://i.pravatar.cc/150?img=52',
      email: 'bob@example.com',
      role: 'Engineer',
    },
  ];
  
// GET all users
router.get('/', (req, res) => {
    return res.json({
      message: "All users",
      users: dummyUsers,
    });
  });

  // GET single user by ID
router.get('/:id', (req, res) => {
    const userId = req.params.userId;
    const user = dummyUsers.find(u => u.id === userId);
  
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
  
    return res.json(user);
  });

router.get('/101', (req, res) => {
    res.send('this is user 101 route');// this gets executed when user visit http://localhost:3000/user/101
});

router.get('/102', (req, res) => {
    res.send('this is user 102 route');// this gets executed when user visit http://localhost:3000/user/102
});


module.exports = router;