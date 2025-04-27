const { networkInterfaces } = require('os');
const fs = require('fs');
const path = require('path');

// Get all network interfaces
const nets = networkInterfaces();
let ipAddress = null;

// Find the first non-internal IPv4 address
for (const name of Object.keys(nets)) {
  // Skip WSL interfaces
  if (name.includes('WSL')) continue;
  
  for (const net of nets[name]) {
    if (net.family === 'IPv4' && !net.internal) {
      ipAddress = net.address;
      break;
    }
  }
  if (ipAddress) break;
}

if (!ipAddress) {
  console.error('Could not find a valid IP address. Make sure you are connected to a network.');
  process.exit(1);
}

// Update the env.ts file
const envPath = path.join(__dirname, '..', 'config', 'env.ts');
let envContent = fs.readFileSync(envPath, 'utf8');

// Update the LOCAL_IP constant
envContent = envContent.replace(
  /const LOCAL_IP = '.*?';/,
  `const LOCAL_IP = '${ipAddress}';`
);

fs.writeFileSync(envPath, envContent);

console.log(`Updated LOCAL_IP to: ${ipAddress}`);
console.log('\nTo apply these changes:');
console.log('1. Make sure your backend server is running (run: node backend/server.js)');
console.log('2. Restart your Expo app');
console.log('3. Try logging in again'); 