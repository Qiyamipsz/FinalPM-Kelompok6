module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Memaksa sistem untuk tidak menggunakan modul eksperimental arsitektur baru
      ['@babel/plugin-transform-flow-strip-types', { allowDeclareFields: true }]
    ],
  };
};