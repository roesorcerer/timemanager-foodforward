const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

module.exports = (() => {
  const config = getDefaultConfig(__dirname);
  
  // Add path aliases
  config.resolver.alias = {
    '@': path.resolve(__dirname),
  };
  
  return config;
})();