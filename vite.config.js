import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    react({
      include: ['**/*.js', '**/*.jsx'],
    }),
  ],

  // Explicitly set root to current directory
  root: __dirname,
  publicDir: path.resolve(__dirname, 'public'),

  build: {
    outDir: path.resolve(__dirname, 'build'),
    emptyOutDir: true,
    sourcemap: false,
    // Explicitly define the entry point - bypasses index.html path resolution
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html'),
    },
  },

  server: {
    port: 3000,
    open: false,
  },
});
