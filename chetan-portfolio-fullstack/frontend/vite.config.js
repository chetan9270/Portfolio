import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// strictPort: the backend only allows the origin listed in its CLIENT_URLS (http://localhost:5173).
// If 5173 were busy, Vite would silently pick another port and every API call would fail with a CORS error.
export default defineConfig({ plugins: [react()], server: { port: 5173, strictPort: true } })
