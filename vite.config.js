import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import os from 'node:os'

//  computer's Wi-Fi address (192.168.1.20).
// The manifest QR codes use it so a phone on the same Wi-Fi can open the link.
function wifiAddress() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) return net.address
    }
  }
  return 'localhost'
}

// vite.dev/config
export default defineConfig({
  plugins: [react()],
  // dashboard reads as __WIFI_ADDRESS__
  define: {
    __WIFI_ADDRESS__: JSON.stringify(wifiAddress())
  },
  // List every html page so "npm run build" includes them, not just index.html
  build: {
    rollupOptions: {
      input: ['index.html', 'dashboard.html']
    }
  },
  server: {
    // Open the site on the Wi-Fi too so phones can reach it (same as npm run dev -- --host)
    host: true,
    proxy: {
      "/api": "http://localhost:3000"
    }
  }
})
