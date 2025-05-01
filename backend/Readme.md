# FoodForward Backend API

A RESTful API for the FoodForward time tracking application, built with Express.js and SQLite.

## Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Development](#development)


## Features

- User authentication and authorization
- Time entry management (clock in/out, manual entries)
- Task management
- Manager approval workflows
- Real-time data synchronization
- RESTful API endpoints
- SQLite database integration
- Firebase Admin integration
- Docker support

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- SQLite3
- Firebase Admin SDK credentials
- Docker (optional)

## Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:
```env
PORT=3000
DB_PATH=./db.sqlite
API_URL=localhost
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

4. Initialize the database:
```bash
npm run init-db
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| DB_PATH | Path to SQLite database | ./db.sqlite |
| API_URL | API base URL | localhost |
| FIREBASE_PROJECT_ID | Firebase project ID | - |
| FIREBASE_PRIVATE_KEY | Firebase private key | - |
| FIREBASE_CLIENT_EMAIL | Firebase client email | - |

### CORS Configuration

The API is configured to accept requests from:
- http://localhost:8081
- http://localhost:19006
- http://localhost:3000
- http://[API_URL]:3000
- http://[API_URL]:8081

## API Documentation

### Authentication

All API endpoints require Firebase authentication. Include the Firebase ID token in the Authorization header:
```
Authorization: Bearer <firebase-id-token>
```

### Time Management Endpoints

#### Get All Time Entries
```
GET /api/time/entries
```
Returns all time entries for all users.

#### Get User Time Entries
```
GET /api/time/entries/user/:userId
```
Returns time entries for a specific user.

#### Create Time Entry
```
POST /api/time/createtime
```
Creates a new time entry.

#### Update Time Entry
```
PUT /api/time/updatetime/:id
```
Updates an existing time entry.

### Task Management Endpoints

#### Get All Tasks
```
GET /api/tasks
```
Returns all available tasks.

#### Create Task
```
POST /api/tasks
```
Creates a new task.

### Manager Endpoints

#### Get Pending Shifts
```
GET /api/manager/pending-shifts
```
Returns all pending time entries awaiting approval.

#### Approve/Reject Shift
```
POST /api/manager/approve-shift
```
Approves or rejects a time entry.

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  profilePic TEXT DEFAULT '',
  role TEXT DEFAULT 'user',
  max_hours INTEGER DEFAULT 10,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
```

### Time Entries Table
```sql
CREATE TABLE time_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL,
  clockIn TEXT NOT NULL,
  clockOut TEXT,
  isClockedIn INTEGER DEFAULT 0,
  duration INTEGER,
  hours_worked REAL,
  taskId TEXT,
  description TEXT,
  approvalStatus TEXT DEFAULT 'pending',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
```

### Tasks Table
```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
```

## Development

1. Start the development server:
```bash
npm run dev
```

2. Run linting:
```bash
npm run lint
```

3. Format code:
```bash
npm run format
```


### Manual Deployment

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## Testing

Run tests:
```bash
npm test
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
