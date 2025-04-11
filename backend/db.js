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




  module.exports = db;