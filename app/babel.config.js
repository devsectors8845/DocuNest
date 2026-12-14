module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // MUST be last: react-native-reanimated/plugin has to be the last
    // plugin in this list, or Reanimated (and expo-router, which depends
    // on it) crashes at startup.
    plugins: ['react-native-reanimated/plugin'],
  };
};
