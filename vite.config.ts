import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 7141,
    proxy: {
      '/api/auth': {
        target: 'http://localhost:8141',
        changeOrigin: true
      }
    }
  }
})
