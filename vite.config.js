import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dotenv from 'dotenv'

dotenv.config()

// Kun i utvikling: Vite-proxyen setter X-Real-IP slik Nginx gjør i produksjon,
// så rollen kan testes i nettleseren. Verdi kan settes i .env.
const devClientIp = process.env.DEV_CLIENT_IP || '192.168.10.10'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('X-Real-IP', devClientIp)
          })
        },
      },
    },
  },
})
