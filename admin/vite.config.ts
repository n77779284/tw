// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  optimizeDeps: {
    include: ["react-best-gradient-color-picker"],  // IMPORTANT FIX
  },

  build: {
    commonjsOptions: {
      include: [/react-best-gradient-color-picker/, /node_modules/], // FIX require()
    },
  },
});
