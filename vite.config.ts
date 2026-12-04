import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    host: true,
    // The optional contact API (server/index.js) runs on :8787 in development.
    proxy: { '/api': 'http://localhost:8787' },
  },
  build: {
    target: 'es2022',
    // three.js is lazy-loaded with the 3D hero, so the heavy chunk is not on the critical path.
    chunkSizeWarningLimit: 1400,
  },
});
