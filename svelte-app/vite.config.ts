import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [svelte()],
  server: {
    proxy: {
      '/api': 'http://localhost:7071',
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Bulma still uses this older Sass syntax.
        silenceDeprecations: ['if-function'],
      },
    },
  },
});
