module.exports = {
  publicPath: process.env.BASE_PATH || '/',
  css: {
    loaderOptions: {
      scss: {
        // Bulma still uses this older Sass syntax.
        sassOptions: { silenceDeprecations: ['if-function'] },
      },
    },
  },
  configureWebpack: {
    devtool: 'source-map',
  },
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:7071',
        ws: true,
        changeOrigin: true,
      },
    },
  },
};
