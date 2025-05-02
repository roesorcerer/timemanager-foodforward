const { networkInterfaces } = require('os');
const fs = require('fs');
const path = require('path');

// Get all network interfaces
const nets = networkInterfaces();
const results = {};

// Find the first non-internal IPv4 address
let ipAddress = null;
for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
    if (net.family === 'IPv4' && !net.internal) {
      if (!results[name]) {
        results[name] = [];
      }
      results[name].push(net.address);
      // Use the first non-internal IPv4 address we find
      if (!ipAddress) {
        ipAddress = net.address;
      }
    }
  }
}

if (!ipAddress) {
  console.error('Could not find a valid IP address. Make sure you are connected to a network.');
  process.exit(1);
}

// Update the .env file
const envPath = path.join(__dirname, '..', '.env');
const apiUrl = `http://${ipAddress}:3000`;

let envContent = '';
if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
}

// Update or add API_URL in .env
if (envContent.includes('API_URL=')) {
  envContent = envContent.replace(/API_URL=.*/, `API_URL=${apiUrl}`);
} else {
  envContent += `\nAPI_URL=${apiUrl}`;
}

fs.writeFileSync(envPath, envContent.trim() + '\n');

// Update config/env.ts
const envTsPath = path.join(__dirname, '..', 'config', 'env.ts');
let envTsContent = fs.readFileSync(envTsPath, 'utf8');

// Update the LOCAL_IP constant
envTsContent = envTsContent.replace(
  /const LOCAL_IP = ['"].*['"];/,
  `const LOCAL_IP = '${ipAddress}';`
);

fs.writeFileSync(envTsPath, envTsContent);

console.log(`Updated API_URL to: ${apiUrl}`);
console.log('\nTo use this in your mobile app:');
console.log('1. Make sure your mobile device is on the same network as this computer');
console.log('2. Restart your backend server');
console.log('3. The mobile app will automatically use this IP address'); 