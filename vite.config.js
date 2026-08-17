import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/esp32-data': {
        target: 'http://10.113.177.165',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/esp32-data/, '/data')
      }
    }
  }
})
