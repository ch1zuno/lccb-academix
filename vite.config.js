import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// The API server binds to PORT from .env (default 4000).
const API_PORT = process.env.PORT || 4000

export default defineConfig({
  plugins: [react(), tailwindcss(), basicSsl()],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/centrifuge') || id.includes('node_modules/zod')) {
            return 'realtime';
          }
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion-dom') || id.includes('node_modules/motion-utils')) {
            return 'motion';
          }
          if (id.includes('node_modules/@supabase')) {
            return 'supabase';
          }
        },
      },
    },
  },
  server: {
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: `http://localhost:${API_PORT}`,
        changeOrigin: true,
      },
      '/realtime-ws': {
        target: `ws://localhost:${API_PORT}`,
        ws: true,
      },
    },
  },
})
