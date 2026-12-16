import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Frontend lives in web/. Dev server proxies /api to the Express backend.
export default defineConfig({
  root: 'web',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3001' },
  },
  build: { outDir: '../dist/web', emptyOutDir: true },
})
