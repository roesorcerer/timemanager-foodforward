const sqlite3 = require('sqlite3').verbose();
const path = require('path');


//create and opening DB file
const dbPath = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    profilePic TEXT,
    role TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )
`, (err) => {
  if (err) {
    console.error('Failed to create users table:', err.message);
  } else {
    console.log('Users table is ready.');
  }
});




  module.exports = db;