import { render, screen } from '@testing-library/react'
import EtiquetaCategoria from '../../components/EtiquetaCategoria'

// Etiqueta de color por categoría
describe('EtiquetaCategoria', () => {
    test('usa el color definido para la categoría', () => {
        render(<EtiquetaCategoria categoria="HIIT" />)
        expect(screen.getByText('HIIT')).toHaveClass('bg-red-100')
    })

    test('una categoría nueva usa el color por defecto', () => {
        render(<EtiquetaCategoria categoria="Pilates" />)
        expect(screen.getByText('Pilates')).toHaveClass('bg-gray-100')
    })
})
