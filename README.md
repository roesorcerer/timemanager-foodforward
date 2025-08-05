# FoodForward TimeTrack

A cross-platform mobile & web timekeeping app built with Expo, React Native, TypeScript, and Express/SQLite. Users clock in/out, track hours, and receive push notifications. Admins can view and manage employee entries via a dedicated dashboard.

---

## Table of Contents

- [Features](#features)  
- [Tech Stack](#tech-stack)  
- [Getting Started](#getting-started)  
  - [Prerequisites](#prerequisites)  
  - [Installation](#installation)  
  - [Environment Configuration](#environment-configuration)  
  - [Running the Frontend](#running-the-frontend)  
  - [Running the Backend](#running-the-backend)  
- [Project Structure](#project-structure)  
- [Available Scripts](#available-scripts)  
- [API Routes](#api-routes)  


---

## Features

- **Clock In / Clock Out**  
  Record work sessions locally and sync with backend.  
- **Role-Based Access**  
  Google Sign-In via Firebase; separate flows for Admin vs. Employee.  
- **Local Notifications**  
  Immediate and scheduled reminders using `expo-notifications`.  
- **Configurable API URL**  
  Easily switch between local development and production with `set-api-url` & `update-ip` scripts.  
- **Admin Dashboard**  
  View recent time entries, manage employees, and generate CSV reports.  

---

## Tech Stack

- **Frontend**  
  - Expo SDK 53 & React Native 0.76 (Typescript)  
  - Expo Router ~5.1 for typed, file-based navigation  
  - Firebase Auth (Google Sign-In) & Firestore  
  - AsyncStorage for local caching  
  - `expo-notifications` for push alerts  
- **Backend**  
  - Node 24+, Express 5  
  - SQLite 5 via `sqlite3`  
  - Firebase Admin for token verification  
  - UUIDs for entity IDs  

---

## Getting Started

### Prerequisites

- Node.js >= 16  
- Yarn npm or npx  
- Expo globally:  
````bash
npm install -g expo
````
For Android/iOS testing: Android Studio or Xcode simulator or ExpoGo app.

Please be aware there can be issues with node versions and expo. 
[Node issues with Expo - correction steps](https://medium.com/@python-javascript-php-html-css/fixing-node-js-module-issues-when-using-expo-to-create-a-react-native-app-1c62bfb60a1d)

---

### Installation 

- Clone Repo

````bash
git clone https://github.com/roesorcerer/ff_time.git
cd ff_time
````

- Install Dependencies

````bash 
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
````

## Environment Configuration

### Frontend 

1. Copy .env
2. In .env, adjust LOCAL_IP to your machine’s IP on Wi-Fi (used for dev):

```bash
LOCAL_IP=172.29.192.1
PROD_URL=https://your-production-url.com
```


3. The Expo config will pick API_URL from env.ts, switching automatically in dev vs. production.

### Backend 

- No extra env file required; CORS is wide open for dev.
- If you add credentials (e.g. Firebase Admin SDK), create a .env and load with dotenv

# Running the Frontend
From FF_TIME

```bash
# Start Metro & Expo DevTools
npm start

# Launch on Android emulator/device
npm expo start:android

# Launch on iOS simulator/device
npm expo start:ios

# Run in web browser
npm expo start:web

```

Running the Backend
from backend/

```bash
# Start the server on port 3000
node server.js
```

## API Architecture

The Express server (`server.js`) mounts a set of RESTful routers under `/api` to interact with users, time entries, tasks, and manager-specific resources.

### Health Check
- **GET /**  
  - Returns a simple HTML greeting to verify the server is running.

### Users (`/api/users`)
- **POST /api/users/verify-email**  
  - Request body: `{ email: string }`  
  - Verifies the user’s email against the allowed list and returns:
    ```json
    {
      "allowed": boolean,
      "role": string,
      "user"?: { id, name, email, profilePic, role },
      "message"?: string
    }
    ```
- **Additional CRUD**  
  - Standard `GET`, `POST`, `PUT`, `DELETE` user-management endpoints are defined in `routes/users.js`.

### Time Entries (`/api/time`)
- **GET /api/time**  
  - Optional query params: `userId`, `startDate`, `endDate`  
  - Retrieves all time entries matching the filters.
- **POST /api/time**  
  - Body: `{ userId: string; clockIn: ISOString; taskId?: string; description?: string }`  
  - Creates a new clock-in entry (`isClockedIn = 1`).
- **PUT /api/time/:id/clock-out**  
  - Body: `{ clockOut: ISOString }`  
  - Clocks out the entry, calculates `hours_worked` and `duration`, and sets `isClockedIn = 0`.
- **PUT /api/time/:id**  
  - Updates any fields on an existing entry (times, task, description, approvalStatus).
- **DELETE /api/time/:id**  
  - Deletes the specified time entry.

### Tasks (`/api/tasks`)
- **GET /api/tasks**  
  - Returns all available tasks (`id`, `name`, `description`).
- **POST /api/tasks**  
  - Body: `{ id: string; name: string; description?: string }`  
  - Creates or upserts a task.
- **PUT /api/tasks/:id**  
  - Updates task name or description.
- **DELETE /api/tasks/:id**  
  - Removes the specified task.

### Manager (`/api/manager`)
- **GET /api/manager/entries**  
  - Fetches the latest time entries across all users for the admin dashboard.
- **GET /api/manager/entries/:userId**  
  - Retrieves time entries for a specific user.
- **PUT /api/manager/entries/:id/approve**  
  - Sets `approvalStatus = 'approved'`.
- **PUT /api/manager/entries/:id/reject**  
  - Sets `approvalStatus = 'rejected'`.
- **GET /api/manager/reports**  
  - Generates downloadable CSV/JSON reports based on query filters.

### Middleware & Configuration
- **CORS** – configured in `server.js` with allowed origins (localhost ports and dynamic `API_URL`).  
- **Body Parsing** – JSON and URL-encoded payloads with a 50 MB limit.  
- **Error Handling** – unhandled errors return `500 { error: 'Something broke!' }`.  

_All endpoints live behind the `/api` prefix, and the server listens on port 3000 (or `process.env.PORT`) on `0.0.0.0`._  
