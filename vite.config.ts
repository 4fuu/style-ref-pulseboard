import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const inOrb = Boolean(process.env.AMP_ORB || process.env.PUBLIC_URL)

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: inOrb ? true : undefined,
  },
  preview: {
    allowedHosts: inOrb ? true : undefined,
  },
})
