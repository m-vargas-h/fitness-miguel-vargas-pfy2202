import { screen, within } from '@testing-library/react'
import Header from '../../components/Header'
import { guardarPlan, itemPlan, renderizar } from '../../test-utils/renderizar'

// Encabezado con la marca, el menú principal y el contador de entrenamientos del plan
describe('Header', () => {
    test('muestra la marca y los enlaces del menú principal', () => {
        renderizar(<Header />)

        expect(screen.getByRole('link', { name: 'Pulso Fit' })).toHaveAttribute('href', '/')
        const menu = within(screen.getByRole('navigation', { name: 'Menú principal' }))
        expect(menu.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
        expect(menu.getByRole('link', { name: 'Entrenamientos' })).toHaveAttribute('href', '/entrenamientos')
        expect(menu.getByRole('link', { name: /mi plan/i })).toHaveAttribute('href', '/mi-plan')
    })

    test('marca como activo el enlace de la ruta actual', () => {
        renderizar(<Header />, { ruta: '/entrenamientos' })

        expect(screen.getByRole('link', { name: 'Entrenamientos' })).toHaveAttribute('aria-current', 'page')
        expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current')
    })

    test('con el plan vacío no muestra el contador', () => {
        renderizar(<Header />)
        expect(screen.queryByLabelText(/entrenamientos en tu plan/i)).not.toBeInTheDocument()
    })

    test('muestra cuántos entrenamientos tiene el plan guardado', () => {
        guardarPlan([itemPlan(), itemPlan({ id: 'hiit-tabata', titulo: 'HIIT Tabata' })])
        renderizar(<Header />)

        expect(screen.getByLabelText('2 entrenamientos en tu plan')).toHaveTextContent('2')
    })
})
