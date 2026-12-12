import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import { cambiarEscenario } from '../../../mocks/escenario'
import Entrenamientos from '../../../components/pages/Entrenamientos'
import { renderizar } from '../../../test-utils/renderizar'

// Archivo separado de Entrenamientos.test.jsx para partir con la caché vacía:
// sin datos guardados, una falla del servidor se muestra como mensaje de error en lugar de las tarjetas.
// El orden importa: la última prueba es la única que termina con datos en caché.
describe('Página Entrenamientos: errores del backend sin datos en caché', () => {
    test('respuesta con formato inválido (escenario del simulador)', async () => {
        cambiarEscenario('formatoInvalido')
        renderizar(<Entrenamientos />)

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('Respuesta con formato inválido')
        expect(alerta).toHaveTextContent('Los datos recibidos no tienen la estructura esperada.')
        expect(within(alerta).getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
    })

    test('error 500 del servidor', async () => {
        server.use(http.get('/api/entrenamientos', () => HttpResponse.json({ mensaje: 'Falla' }, { status: 500 })))
        renderizar(<Entrenamientos />)

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('El servidor tuvo un problema')
        expect(alerta).toHaveTextContent('Error 500: el servidor no pudo procesar la solicitud.')
        expect(screen.queryByRole('article')).not.toBeInTheDocument()
    })

    test('sin conexión y luego "Reintentar" cuando el servidor vuelve', async () => {
        cambiarEscenario('sinConexion')
        renderizar(<Entrenamientos />)

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('Sin conexión con el servidor')

        cambiarEscenario('normal')
        await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByText('9 entrenamientos encontrados')).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
})
