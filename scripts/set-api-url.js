const { networkInterfaces } = require('os');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function getWindowsIpAddress() {
  try {
    const output = execSync('ipconfig', { encoding: 'utf8' });
    const lines = output.split('\n');
    let currentAdapter = '';
    let ipv4Address = '';

    console.log('Scanning network interfaces...');

    for (let line of lines) {
      line = line.trim();
      
      // Track current adapter
      if (line && !line.startsWith(' ') && !line.startsWith('Windows')) {
        currentAdapter = line.replace(':', '');
        console.log(`\nChecking adapter: ${currentAdapter}`);
      }

      // Look for IPv4 address
      if (line.includes('IPv4 Address')) {
        ipv4Address = line.split(':')[1].trim();
        console.log(`Found IPv4 address: ${ipv4Address} on ${currentAdapter}`);
        
        // Skip localhost and virtual adapters
        if (!ipv4Address.startsWith('127.') && !currentAdapter.toLowerCase().includes('virtual')) {
          console.log(`Selected IP address: ${ipv4Address}`);
          return ipv4Address;
        }
      }
    }
    return null;
  } catch (error) {
    console.error('Error running ipconfig:', error);
    return null;
  }
}

// Get IP address using Windows-specific method
const ipAddress = getWindowsIpAddress();

if (!ipAddress) {
  console.error('\nError: Could not find a valid IP address. Make sure you are connected to a network.');
  process.exit(1);
}

// Update the .env file
const envPath = path.join(__dirname, '..', '.env');
const apiUrl = `http://${ipAddress}:3000`;

console.log(`\nUpdating API URL to: ${apiUrl}`);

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
  `const LOCAL_IP = '${ipAddress}'; // Updated by set-api-url.js`
);

fs.writeFileSync(envTsPath, envTsContent);

console.log('\nSuccessfully updated configuration files:');
console.log(`1. ${envPath}`);
console.log(`2. ${envTsPath}`);

console.log('\nTo use this in your mobile app:');
console.log('1. Make sure your mobile device is on the same network as this computer');
console.log('2. Restart your backend server');
console.log('3. The mobile app will automatically use this IP address'); 