const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

module.exports = (() => {
  const config = getDefaultConfig(__dirname);

  config.resolver.unstable_enablePackageExports = false;

  
  // Add path aliases
  config.resolver.alias = {
    '@': path.resolve(__dirname),
  };
  
  return config;
})();