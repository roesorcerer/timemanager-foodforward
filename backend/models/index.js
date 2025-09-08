import { Sequelize, DataTypes } from 'sequelize';

import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = process.env.DB_PATH || resolve(__dirname, '../data/db.sqlite');
console.log('Sequelize using database file:', dbPath);
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath
});

// Define a User model matching the users table
const User = sequelize.define('User', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  profilePic: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: ''
  },
  role: {
    type: DataTypes.STRING,
    defaultValue: 'user'
  },
  max_hours: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  createdAt: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: () => new Date().toISOString()
  },
  updatedAt: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: () => new Date().toISOString()
  }
}, {
  tableName: 'users', // <-- force lowercase table name
  timestamps: false,
  hooks: {
    beforeCreate: (user, options) => {
      const now = new Date().toISOString();
      user.createdAt = now;
      user.updatedAt = now;
    },
    beforeUpdate: (user, options) => {
      user.updatedAt = new Date().toISOString();
    },
    beforeBulkUpdate: (options) => {
      options.attributes = options.attributes || {};
      options.attributes.updatedAt = new Date().toISOString();
    }
  }
});


// Define a Task model matching the tasks table
const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: ''
  }
}, {
  tableName: 'tasks',
  timestamps: false
});

// Define a Time model matching the times table
const Time = sequelize.define('Time', {
  entryId: {
    type: DataTypes.STRING,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  clockIn: {
    type: DataTypes.DATE,
    allowNull: false
  },
  clockOut: {
    type: DataTypes.DATE,
    allowNull: true
  },
  isClockedIn: {
    type: DataTypes.BOOLEAN,
    allowNull: false
  },
  hours_worked: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  duration: {
    type: DataTypes.FLOAT,
    allowNull: true,
    defaultValue: () => {
      const clockedIn = new Date();
      const clockedOut = new Date();
      return (clockedIn - clockedOut) / 1000 / 60 / 60; // duration in hours
    }
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: ''
  },
  approvalStatus: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'pending'
  }, 
  createdAt: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: () => new Date().toISOString()
  },
  updatedAt: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: () => new Date().toISOString()
  }
}, {
  tableName: 'time_entries',
  timestamps: false
});

export { sequelize, User, Task, Time };