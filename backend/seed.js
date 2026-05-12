import { sequelize, User, Task } from './models/index.js';
import { v4 as uuidv4 } from 'uuid';

if (process.env.NODE_ENV === 'production') {
  console.error('ERROR: Seed script cannot run in production!');
  process.exit(1);
}

// Seed the database with test data
async function seedDatabase() {
  try {
    // Sync the database (creates tables if they don't exist)
    await sequelize.sync({ force: true }); // force: true drops and recreates tables
    
    console.log('Database synced successfully!');

    // Create test users
    const testUsers = [
      {
        id: uuidv4(),
        name: 'Test User',
        email: 'user@test.com',
        password: 'password',
        role: 'user',
        max_hours: 10
      },
      {
        id: uuidv4(),
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'password',
        role: 'admin',
        max_hours: 40
      },
      {
        id: uuidv4(),
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user',
        max_hours: 15
      }
    ];

    for (const userData of testUsers) {
      await User.create(userData);
      console.log(`Created user: ${userData.name} (${userData.email})`);
    }

    // Create test tasks
    const testTasks = [
      {
        id: uuidv4(),
        name: 'Food Preparation',
        description: 'Preparing meals and ingredients'
      },
      {
        id: uuidv4(),
        name: 'Serving',
        description: 'Serving food to customers'
      },
      {
        id: uuidv4(),
        name: 'Cleaning',
        description: 'Kitchen and dining area cleanup'
      },
      {
        id: uuidv4(),
        name: 'Inventory',
        description: 'Managing food inventory and supplies'
      }
    ];

    for (const taskData of testTasks) {
      await Task.create(taskData);
      console.log(`Created task: ${taskData.name}`);
    }

    console.log('Database seeded successfully!');
    
    // Test login credentials
    console.log('\n=== Test Login Credentials ===');
    console.log('User Account:');
    console.log('  Email: user@test.com');
    console.log('  Password: password');
    console.log('');
    console.log('Admin Account:');
    console.log('  Email: admin@test.com');
    console.log('  Password: password');
    console.log('===============================');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await sequelize.close();
  }
}

seedDatabase();