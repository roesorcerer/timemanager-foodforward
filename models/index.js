import { Sequelize, DataTypes } from 'sequelize';

// Connect to SQLite database
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './backend/data/db.sqlite'
});

// Define a User model
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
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
    defaultValue: ''
  },
  role: {
    type: DataTypes.STRING,
    defaultValue: 'user'
  },
  max_hours: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  }
}, {
  timestamps: true // adds createdAt and updatedAt automatically
});

export { sequelize, User };
