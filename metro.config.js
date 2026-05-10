const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Required by WatermelonDB
config.resolver.unstable_allowRequireContext = true;

module.exports = config;
