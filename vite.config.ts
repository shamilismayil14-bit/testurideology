import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project site: https://<user>.github.io/testurideology/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/testurideology/',
  plugins: [react()],
})
