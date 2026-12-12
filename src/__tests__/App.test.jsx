import { render, screen, within } from '@testing-library/react'
import App from '../App'

// App completa (BrowserRouter, Apollo y plan de entrenamiento). jsdom parte en "/", así que se ve el inicio.
describe('App', () => {
    test('renderiza la página de inicio con las categorías obtenidas del mock REST', async () => {
        render(<App />)

        expect(await screen.findByRole('heading', { name: 'Entrena con un plan y sigue tu progreso' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Explorar entrenamientos' })).toHaveAttribute('href', '/entrenamientos')

        // Mientras responde MSW se ve el indicador de carga y luego un enlace por categoría
        const cardio = await screen.findByRole('link', { name: 'Cardio (2)' })
        expect(cardio).toHaveAttribute('href', '/entrenamientos?categoria=Cardio')
        expect(within(cardio.closest('ul')).getAllByRole('link').map(enlace => enlace.textContent))
            .toEqual(['Cardio (2)', 'Fuerza (3)', 'HIIT (2)', 'Flexibilidad (2)'])
    })
})
