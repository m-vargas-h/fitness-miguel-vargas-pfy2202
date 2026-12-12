import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Configuración de Vite: https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/fitness-miguel-vargas-pfy2202/',
})
