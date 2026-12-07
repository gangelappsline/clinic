import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Necesario para servir la app dentro de iframes de preview (Arena, CodeSandbox…)
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    allowedHosts: true,
    cors: true,
    hmr: {
      clientPort: 443,
    },
  },
  build: {
    // Divide el bundle en chunks razonables para mejor caché.
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          query: ['@tanstack/react-query'],
          motion: ['motion'],
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
