const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Memaksa bundler untuk mematikan fitur arsitektur baru (New Arch / Bridgeless)
config.transformer.getTransformOptions = async () => ({
  transform: {
    experimentalImportSupport: false,
    inlineRequires: true,
  },
});

module.exports = config;