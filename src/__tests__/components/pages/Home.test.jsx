import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import Home from '../../../components/pages/Home'
import { guardarPlan, itemPlan, renderizar } from '../../../test-utils/renderizar'

// Página de inicio: presentación, progreso del plan y accesos por categoría.
// El error va primero porque la caché REST se mantiene entre las pruebas de este archivo.
describe('Página Home', () => {
    test('si la API falla sin datos en caché muestra el error con opción de reintentar', async () => {
        server.use(http.get('/api/entrenamientos', () => HttpResponse.json({}, { status: 500 })))
        renderizar(<Home />)

        expect(screen.getByRole('status', { name: 'Cargando categorías' })).toBeInTheDocument()
        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('El servidor tuvo un problema')
        expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
    })

    test('sin entrenamientos en el plan no muestra la sección de progreso', async () => {
        renderizar(<Home />)

        expect(screen.getByRole('link', { name: 'Ver mi plan' })).toHaveAttribute('href', '/mi-plan')
        expect(await screen.findByRole('link', { name: 'Fuerza (3)' })).toHaveAttribute('href', '/entrenamientos?categoria=Fuerza')
        expect(screen.queryByText('Tu progreso')).not.toBeInTheDocument()
    })

    test('con entrenamientos en el plan muestra el resumen de progreso', async () => {
        guardarPlan([itemPlan({ sesiones: [new Date().toISOString()] })])
        renderizar(<Home />)

        expect(screen.getByText('Tu progreso')).toBeInTheDocument()
        expect(screen.getByText('1 de 4 sesiones')).toBeInTheDocument()
        expect(await screen.findByRole('link', { name: 'HIIT (2)' })).toBeInTheDocument()
    })
})
