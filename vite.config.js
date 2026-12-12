import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// daisyUI is loaded from src/index.css via @plugin, not here
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
