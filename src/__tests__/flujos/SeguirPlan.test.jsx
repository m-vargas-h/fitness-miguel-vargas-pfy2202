import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AppRoutes from '../../routes/AppRoutes'
import { renderizar } from '../../test-utils/renderizar'

// Prueba de integración: recorre la app completa (rutas, REST, GraphQL y plan) como lo haría un usuario
describe('Flujo: elegir un entrenamiento y registrar una sesión', () => {
    test('desde el inicio hasta registrar la primera sesión en "Mi plan"', async () => {
        renderizar(<AppRoutes />)

        // Inicio -> categoría Cardio
        await userEvent.click(await screen.findByRole('link', { name: 'Cardio (2)' }))
        expect(await screen.findByText('2 entrenamientos encontrados')).toBeInTheDocument()

        // Listado -> detalle del circuito de cuerda
        const cuerda = screen.getByRole('heading', { name: 'Circuito de cuerda' }).closest('article')
        await userEvent.click(within(cuerda).getByRole('link', { name: 'Ver ejercicios' }))
        expect(await screen.findByRole('heading', { level: 2, name: 'Circuito de cuerda' })).toBeInTheDocument()
        expect(await screen.findByTestId('total-calorias')).toHaveTextContent('180 kcal')

        // Agregar al plan e ir a "Mi plan" desde el menú
        await userEvent.click(screen.getByRole('button', { name: '+ Agregar a mi plan' }))
        await userEvent.click(within(screen.getByRole('navigation', { name: 'Menú principal' })).getByRole('link', { name: /mi plan/i }))
        expect(await screen.findByText('1 entrenamiento en tu plan')).toBeInTheDocument()

        // Registrar la sesión
        await userEvent.click(screen.getByRole('button', { name: '✓ Registrar sesión' }))
        expect(screen.getByText('1 sesión completada')).toBeInTheDocument()
        expect(screen.getByText('Calorías quemadas').nextSibling).toHaveTextContent('180 kcal')
        expect(screen.getByText('1 de 4 sesiones')).toBeInTheDocument()
    })
})
