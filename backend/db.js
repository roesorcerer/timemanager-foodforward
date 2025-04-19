const sqlite3 = require('sqlite3').verbose();
const path = require('path');


//create and opening DB file
const dbPath =
  process.env.DB_PATH || path.join(__dirname, "db.sqlite");

const db = new sqlite3.Database(dbPath, err => {
  if (err) {
    console.error('Failed to open database:', err.message);
  } else {
    console.log(`Connected to SQLite at ${dbPath}`);
  }
});

const now = new Date().toISOString();
const users = [
  ['JehM07AQAiNYk3aeEFjZGSqUVPy2', 'Rowan Stratton', 'astratt89@gmail.com', '', 'admin', now, now],
  ['u4plnAEc2VP3L2gzKQhIBlmgIvv1', 'Test User', 'test@example.com', '', 'user', now, now],
  ['PHMOiH5MHhg74lWouJKfCi1IaKA2', 'Rowan Stratton', 'strat238@d.umn.edu', '', 'user', now, now]
];

const insertSql = `
INSERT INTO users (id, name, email, profilePic, role, createdAt, updatedAt)
VALUES (?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  email = excluded.email,
  profilePic = excluded.profilePic,
  role = excluded.role,
  updatedAt = excluded.updatedAt;
`;

users.forEach(user => {
  db.run(insertSql, user, err => {
    if (err) console.error('Insert error:', err);
    else console.log(`Inserted user ${user[1]}`);
  });
});




  module.exports = db;