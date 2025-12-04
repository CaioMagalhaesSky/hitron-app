const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// 🚀 Força o Metro a usar o Watchman corretamente
config.transformer = {
  ...config.transformer,
  unstable_allowRequireContext: true,
};

config.watchFolders = [__dirname];

// ESTA É A LINHA CORRETA PARA FORÇAR WATCHMAN:
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => middleware,
};

config.resolver = {
  ...config.resolver,
  useWatchman: true, // ← ESTA É A KEY CORRETA
};

module.exports = config;
