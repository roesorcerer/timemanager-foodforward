const admin = require('../firebaseAdmin');
const db = require('../db');

async function registerUser() {
  try {
    // Get user from SQLite database
    const user = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE email = ?', ['strat238@d.umn.edu'], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!user) {
      console.error('User not found in database');
      process.exit(1);
    }

    // Check if user exists in Firebase
    let firebaseUser;
    try {
      firebaseUser = await admin.auth().getUserByEmail(user.email);
      console.log('User already exists in Firebase:', firebaseUser.uid);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        // Create user in Firebase
        firebaseUser = await admin.auth().createUser({
          email: user.email,
          displayName: user.name,
          photoURL: user.profilePic || '',
        });
        console.log('Created user in Firebase:', firebaseUser.uid);
      } else {
        throw error;
      }
    }

    // Update SQLite database with Firebase UID
    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET id = ? WHERE email = ?',
        [firebaseUser.uid, user.email],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    console.log('Successfully registered user:', {
      email: user.email,
      name: user.name,
      role: user.role,
      firebaseUid: firebaseUser.uid
    });

    process.exit(0);
  } catch (error) {
    console.error('Error registering user:', error);
    process.exit(1);
  }
}

registerUser(); 