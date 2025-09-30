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

// Drop all tables to start from scratch
db.serialize(() => {

  db.run("DROP TABLE IF EXISTS time_entries");
  db.run("DROP TABLE IF EXISTS users");
  db.run("DROP TABLE IF EXISTS tasks");

  // Now create tables as before
  console.log('Creating tables if they don\'t exist...');
  console.log('Creating tables if they don\'t exist...');
  // Creating the user table with attributes. 
  db.run(` 
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      profilePic TEXT DEFAULT '',
      role TEXT DEFAULT 'user',
      max_hours INTEGER DEFAULT 10,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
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
      description TEXT,
      approvalStatus TEXT DEFAULT 'pending',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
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
        timeEntryId TEXT NOT NULL,
        taskId TEXT NOT NULL,
        PRIMARY KEY (timeEntryId, taskId),
        FOREIGN KEY (timeEntryId) REFERENCES time_entries(entryId) ON DELETE CASCADE,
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

      // Insert one test user
      const testUser = {
        id: 'b7e23ec2-9af2-4b0b-8e41-da31e868d572', // valid UUID
        name: 'Test User',
        email: 'testuser@example.com',
        password: 'password123',
        profilePic: '',
        role: 'user',
        max_hours: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.run(
        `INSERT INTO users (id, name, email, password, profilePic, role, max_hours, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          testUser.id,
          testUser.name,
          testUser.email,
          testUser.password,
          testUser.profilePic,
          testUser.role,
          testUser.max_hours,
          testUser.createdAt,
          testUser.updatedAt
        ],
        (err) => {
          if (err) console.error('Error inserting test user:', err);
          else console.log('Test user inserted successfully');
        }
      );

      // Show contents of time_entries table
      db.all("SELECT * FROM time_entries", (err, rows) => {
        if (err) console.error('Error checking time_entries:', err);
        else console.log('Time entries:', rows);
      });
    }
  });
});




// Remove all test data and sample inserts so you can build tables step by step

export { app, db };
