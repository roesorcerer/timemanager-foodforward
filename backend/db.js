const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

// 1) open DB
const dbPath = process.env.DB_PATH || path.join(__dirname, "db.sqlite");
const db     = new sqlite3.Database(dbPath, err => {
  if (err) console.error("Failed to open database:", err.message);
  else     console.log(`Connected to SQLite at ${dbPath}`);
});

// 2) create tables if they don't exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS time_entries (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      userId      TEXT    NOT NULL,
      clockIn     TEXT    NOT NULL,
      clockOut    TEXT,
      isClockedIn INTEGER NOT NULL,
      hours_worked REAL,
      duration    INTEGER,
      createdAt   TEXT    NOT NULL,
      updatedAt   TEXT    NOT NULL,
      taskId      TEXT,
      description TEXT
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

// 3) your data
const now   = new Date().toISOString();
const users = [
  ['JehM07AQAiNYk3aeEFjZGSqUVPy2', 'Rowan Stratton', 'astratt89@gmail.com', '', 'admin', now, now],
  ['u4plnAEc2VP3L2gzKQhIBlmgIvv1', 'Test User',        'test@example.com', '', 'user',  now, now],
  ['PHMOiH5MHhg74lWouJKfCi1IaKA2', 'Rowan Stratton', 'strat238@d.umn.edu', '', 'user',  now, now]
];

const tasks = [
  ['1w34few', 'Cooking'],
  ['3rurseu', 'Dishes']
];

// 4) UPSERT statements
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

// 5) map & run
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

module.exports = db;
