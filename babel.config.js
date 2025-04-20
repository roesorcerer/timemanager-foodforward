module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    overrides: [
      {
        test: (filename) => {
          return filename
            ? filename.includes('node_modules') || filename.includes('index.js')
            : false;
        },
        compact: true
      },
      {
       
        test: (filename) => {
          return filename
            ? filename.includes('/app/') || filename.includes('/screens/') || filename.includes('/components/')
            : false;
        },
        plugins: [
          'react-native-reanimated/plugin',
          'expo-router/babel'  
        ]
      }
    ]
  };
};