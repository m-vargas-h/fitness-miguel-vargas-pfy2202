import { render, screen } from '@testing-library/react'
import Cargando from '../../components/Cargando'
import EsqueletoTarjetas from '../../components/EsqueletoTarjetas'

// Indicadores de carga usados sin props (valores por defecto) y con props
describe('Indicadores de carga', () => {
    test('Cargando muestra "Cargando..." por defecto o el mensaje recibido', () => {
        const { rerender } = render(<Cargando />)
        expect(screen.getByRole('status')).toHaveTextContent('Cargando...')

        rerender(<Cargando mensaje="Cargando ejercicios..." />)
        expect(screen.getByRole('status')).toHaveTextContent('Cargando ejercicios...')
    })

    test('EsqueletoTarjetas muestra 3 tarjetas por defecto o la cantidad indicada', () => {
        const { container, rerender } = render(<EsqueletoTarjetas />)
        expect(screen.getByRole('status', { name: 'Cargando...' })).toBeInTheDocument()
        expect(container.querySelectorAll('.tarjeta')).toHaveLength(3)

        rerender(<EsqueletoTarjetas cantidad={6} mensaje="Cargando entrenamientos..." />)
        expect(screen.getByRole('status', { name: 'Cargando entrenamientos...' })).toBeInTheDocument()
        expect(container.querySelectorAll('.tarjeta')).toHaveLength(6)
    })
})
