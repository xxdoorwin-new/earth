import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  worker: {
    format: 'es'
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    target: 'es2022'
  },
  server: {
    port: 5173,
    strictPort: true
  }
});
