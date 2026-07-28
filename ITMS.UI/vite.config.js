import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:7231', // Backend adresin
        changeOrigin: true,
        secure: false, // SSL sertifika engelini aşar
      },
    },
  },
})
