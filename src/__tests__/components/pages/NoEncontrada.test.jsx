import { screen } from '@testing-library/react'
import AppRoutes from '../../../routes/AppRoutes'
import { renderizar } from '../../../test-utils/renderizar'

// Una ruta que no existe muestra la página 404 dentro del Layout (encabezado y pie incluidos)
describe('Página NoEncontrada', () => {
    test('una ruta inexistente muestra el mensaje y el enlace al inicio', async () => {
        renderizar(<AppRoutes />, { ruta: '/ruta/que-no-existe' })

        expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
        expect(screen.getByRole('link', { name: 'Pulso Fit' })).toBeInTheDocument()
        expect(screen.getByRole('combobox', { name: /simular respuesta del servidor/i })).toBeInTheDocument()
    })
})
