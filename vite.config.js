import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig({
  plugins: [react(), tailwindcss(), basicSsl()],
  server: {
    host: true, // Needed for local network access (mobile testing)
    allowedHosts: true,
    https: false, // disabled for Cloudflare tunnel // Secure context for WebXR
    port: 5174,
  },
})
