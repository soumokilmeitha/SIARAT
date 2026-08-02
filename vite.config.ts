import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('react') || id.includes('react-router')) return 'vendor'
          if (id.includes('recharts')) return 'charts'
          if (id.includes('xlsx')) return 'xlsx'
          if (id.includes('jspdf')) return 'pdf'
          if (id.includes('@fullcalendar')) return 'fullcalendar'
        },
      },
    },
  },
})
