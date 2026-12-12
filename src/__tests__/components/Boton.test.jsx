import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Boton from '../../components/Boton'

// Botón reutilizable: botón normal o enlace según reciba "to"
describe('Boton', () => {
    test('sin "to" es un botón que ejecuta onClick', async () => {
        const alHacerClic = jest.fn()
        render(<Boton onClick={alHacerClic}>Reintentar</Boton>)

        const boton = screen.getByRole('button', { name: 'Reintentar' })
        expect(boton).toHaveAttribute('type', 'button')
        expect(boton).toHaveClass('btn', 'btn-primario')

        await userEvent.click(boton)
        expect(alHacerClic).toHaveBeenCalledTimes(1)
    })

    test('con "to" se renderiza como enlace', () => {
        render(
            <MemoryRouter>
                <Boton to="/entrenamientos" variante="secundario" className="w-full">Ver entrenamientos</Boton>
            </MemoryRouter>,
        )

        const enlace = screen.getByRole('link', { name: 'Ver entrenamientos' })
        expect(enlace).toHaveAttribute('href', '/entrenamientos')
        expect(enlace).toHaveClass('btn', 'btn-secundario', 'w-full')
    })
})
