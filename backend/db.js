const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

//  open DB
const dbPath = process.env.DB_PATH || path.join(__dirname, "db.sqlite");
const db     = new sqlite3.Database(dbPath, err => {
  if (err) console.error("Failed to open database:", err.message);
  else     console.log(`Connected to SQLite at ${dbPath}`);
});

//  create tables if they don't exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      profilePic TEXT DEFAULT '',
      role TEXT DEFAULT 'user',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      UNIQUE(email) ON CONFLICT REPLACE
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS time_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId TEXT NOT NULL,
      clockIn TEXT NOT NULL,
      clockOut TEXT,
      isClockedIn INTEGER DEFAULT 0,
      hours_worked REAL,
      duration INTEGER,
      taskId TEXT,
      description TEXT,
      approvalStatus TEXT DEFAULT 'pending',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id)
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          TEXT    PRIMARY KEY,
      name        TEXT    NOT NULL,
      description TEXT    DEFAULT ''
    );
  `);
});

//your data
const now   = new Date().toISOString();
const users = [
  ['JehM07AQAiNYk3aeEFjZGSqUVPy2', 'Rowan Stratton', 'astratt89@gmail.com', '', 'admin', now, now],
  ['u4plnAEc2VP3L2gzKQhIBlmgIvv1', 'Test User', 'test@example.com', '', 'user', now, now],
  ['PHMOiH5MHhg74lWouJKfCi1IaKA2', 'Rowan Stratton', 'strat238@d.umn.edu', '', 'user', now, now],
  ['bYeEQVXTRwbnKKyn4P1yAsYwJZN2', 'Pavel Novikau', 'novik011@d.umn.edu', '', 'admin', now, now]
];

const tasks = [
  ['1w34few', 'Cooking'],
  ['3rurseu', 'Dishes']
];

// UPSERT statements
const insertSql = `
  INSERT INTO users (id, name, email, profilePic, role, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name       = excluded.name,
    email      = excluded.email,
    profilePic = excluded.profilePic,
    role       = excluded.role,
    updatedAt  = excluded.updatedAt;
`;

const insertSqlTasks = `
  INSERT INTO tasks (id, name)
  VALUES (?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name;
`;

// map & run
users.forEach(userRow => {
  db.run(insertSql, userRow, err => {
    if (err) console.error("User insert error:", err.message);
    else     console.log(`Upserted user ${userRow[1]}`);
  });
});

tasks.forEach(([id, name]) => {
  db.run(insertSqlTasks, [id, name], err => {
    if (err) console.error("Task insert error:", err.message);
    else     console.log(`Upserted task "${name}"`);
  });
});

// Add more test entries with different times
const testEntries = [
  {
    userId: 'JehM07AQAiNYk3aeEFjZGSqUVPy2',
    clockIn: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    clockOut: new Date().toISOString(),
    isClockedIn: 0,
    taskId: '1w34few',
    description: 'Latest entry',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    userId: 'u4plnAEc2VP3L2gzKQhIBlmgIvv1',
    clockIn: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    clockOut: new Date(Date.now() - 3600000).toISOString(),
    isClockedIn: 0,
    taskId: '3rurseu',
    description: 'Previous entry',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    userId: 'PHMOiH5MHhg74lWouJKfCi1IaKA2',
    clockIn: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
    clockOut: new Date(Date.now() - 7200000).toISOString(),
    isClockedIn: 0,
    taskId: '1w34few',
    description: 'Earlier entry',
    createdAt: new Date(Date.now() - 10800000).toISOString(),
    updatedAt: new Date(Date.now() - 7200000).toISOString()
  }
];

// Update the insert statement to handle conflicts properly
const insertTimeEntry = `
  INSERT INTO time_entries (
    userId, clockIn, clockOut, isClockedIn, taskId, 
    description, createdAt, updatedAt
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

// Insert test entries
testEntries.forEach(entry => {
  db.run(insertTimeEntry, [
    entry.userId,
    entry.clockIn,
    entry.clockOut,
    entry.isClockedIn,
    entry.taskId,
    entry.description,
    entry.createdAt,
    entry.updatedAt
  ], (err) => {
    if (err) console.error('Error inserting test time entry:', err);
    else console.log('Inserted test time entry');
  });
});

module.exports = db;
