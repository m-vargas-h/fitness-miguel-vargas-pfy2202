import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    // Dirección de la app con "npm run dev" (Vite la sirve bajo la base del sitio publicado).
    // Con baseUrl, cy.visit('/entrenamientos') abre .../fitness-miguel-vargas-pfy2202/entrenamientos
    baseUrl: 'http://localhost:5173/fitness-miguel-vargas-pfy2202',
    viewportWidth: 1280,
    viewportHeight: 800,
  },
})
