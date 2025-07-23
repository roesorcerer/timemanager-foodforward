import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import sqlite3 from 'sqlite3';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create Express app
const app = express();

// Open DB
const dbPath = process.env.DB_PATH || join(__dirname, "./data/db.sqlite");
console.log(`Attempting to open database at: ${dbPath}`);

const db = new sqlite3.Database(dbPath, err => {
  if (err) {
    console.error("Failed to open database:", err.message);
    process.exit(1);
  } else {
    console.log(`Connected to SQLite at ${dbPath}`);
  }
});

// Create tables if they don't exist
db.serialize(() => {
  console.log('Creating tables if they don\'t exist...');
  
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      profilePic TEXT DEFAULT '',
      role TEXT DEFAULT 'user',
      max_hours INTEGER DEFAULT 10,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      UNIQUE(email) ON CONFLICT REPLACE
    );
  `, (err) => {
    if (err) console.error('Error creating users table:', err);
    else console.log('Users table created/verified');
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS time_entries (
      entryId TEXT PRIMARY KEY,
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
  `, (err) => {
    if (err) console.error('Error creating time_entries table:', err);
    else console.log('Time_entries table created/verified');
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT ''
    );
  `, (err) => {
    if (err) console.error('Error creating tasks table:', err);
    else console.log('Tasks table created/verified');
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS time_entry_performed_tasks (
        timeEntryId INTEGER NOT NULL,
        taskId TEXT NOT NULL,
        PRIMARY KEY (timeEntryId, taskId),
        FOREIGN KEY (timeEntryId) REFERENCES time_entries(id) ON DELETE CASCADE,
        FOREIGN KEY (taskId) REFERENCES tasks(id)

    );
  `, (err) => {
    if (err) console.error('Error creating entry tasks table:', err);
    else console.log('Entry Tasks table created/verified');
  });


  // Verify tables exist and show their contents
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
    if (err) console.error('Error checking tables:', err);
    else {
      console.log('Existing tables:', tables.map(t => t.name));
      
      // Add max_hours column if it doesn't exist
      db.run(`
        ALTER TABLE users ADD COLUMN max_hours INTEGER DEFAULT 10;
      `, (err) => {
        if (err && !err.message.includes('duplicate column name')) {
          console.error('Error adding max_hours column:', err);
        } else {
          console.log('max_hours column verified');
        }
      });

      // Show contents of time_entries table
      db.all("SELECT * FROM time_entries", (err, rows) => {
        if (err) console.error('Error checking time_entries:', err);
        else console.log('Time entries:', rows);
      });
    }
  });
});

//your data
const now   = new Date().toISOString();
const users = [
  ['JehM07AQAiNYk3aeEFjZGSqUVPy2', 'Rowan Stratton', 'astratt89@gmail.com', '', 10, 'admin', now, now],
  ['PHMOiH5MHhg74lWouJKfCi1IaKA2', 'Rowan Stratton', 'strat238@d.umn.edu', '', 10, 'user', now, now],

  ['bYeEQVXTRwbnKKyn4P1yAsYwJZN2', 'Pavel Novikau', 'novik011@d.umn.edu', '', 10, 'admin', now, now],
  ['bYPEQVZTRwb34KKyn4P1yAsYwJZ2', 'Pavlo Nazaranko', 'novikovpavel031@gmail.com', '', 10, 'user', now, now],

  ['u4plnAEc2VP3L2gzKQhIBlmgIvv1', 'Test User', 'test@example.com', '', 10, 'user', now, now],
  
];

const tasks = [
  ['1w34few', 'Cooking', 'Cooking Various Stuff'],
  ['3rurseu', 'Dishes', 'Dish Pit'],
  ['145hell', 'Organizing Boxes', 'Boxonian Org']
];

// UPSERT statements
const insertSql = `
  INSERT INTO users (id, name, email, profilePic, max_hours, role, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name       = excluded.name,
    email      = excluded.email,
    profilePic = excluded.profilePic,
    role       = excluded.role,
    max_hours  = excluded.max_hours,
    updatedAt  = excluded.updatedAt;
`;

const insertSqlTasks = `
  INSERT INTO tasks (id, name, description)
  VALUES (?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name;
`;

const insertSqlEntryTasks = `
  INSERT INTO time_entry_performed_tasks (timeEntryId, taskId)
  VALUES (?, ?)
`;

// map & run
users.forEach(userRow => {
  db.run(insertSql, userRow, err => {
    if (err) console.error("User insert error:", err.message);
    else     console.log(`Upserted user ${userRow[1]}`);
  });
});

tasks.forEach(([id, name, description]) => {
  db.run(insertSqlTasks, [id, name, description], err => {
    if (err) console.error("Task insert error:", err.message);
    else     console.log(`Upserted task "${name}"`);
  });
});

// Add more test entries with different times
const testEntries = [
  {
    entryId: '1',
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
    entryId: '2',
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
    entryId: '3',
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


const testTaskEntry = [
  {
    timeEntryId: 1, 
    taskId: '1w34few',
  },
  {
    timeEntryId: 2, 
    taskId: '3rurseu'
  },
  {
    timeEntryId: 3, 
    taskId: '145hell'
  }
];

// Update the insert statement to handle conflicts properly
const insertTimeEntry = `
  INSERT INTO time_entries (
    entryId, userId, clockIn, clockOut, isClockedIn, taskId, 
    description, createdAt, updatedAt
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Insert test entries
testEntries.forEach(entry => {
  db.run(insertTimeEntry, [
    entry.entryId,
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

testTaskEntry.forEach(entry => {
  db.run(insertSqlEntryTasks, [
    entry.timeEntryId,
    entry.taskId,
  ], (err) => {
    if (err) console.error('Error inserting test time entry task:', err);
    else console.log('Inserted test time entry task');
  });
});





export { app, db };
