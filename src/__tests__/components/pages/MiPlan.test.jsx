import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MiPlan from '../../../components/pages/MiPlan'
import { CLAVE_PLAN } from '../../../constants/plan'
import { guardarPlan, itemPlan, renderizar } from '../../../test-utils/renderizar'

// Página "Mi plan": seguimiento de los entrenamientos agregados y registro de sesiones
const items = () => screen.getAllByTestId('item-plan')
const guardado = () => JSON.parse(localStorage.getItem(CLAVE_PLAN))

const tabata = itemPlan({ id: 'hiit-tabata', titulo: 'HIIT Tabata', categoria: 'HIIT', duracion: 20, calorias: 225 })

describe('Página MiPlan', () => {
    test('con el plan vacío invita a revisar los entrenamientos', () => {
        renderizar(<MiPlan />)

        expect(screen.getByText(/Tu plan está vacío/)).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Ver entrenamientos' })).toHaveAttribute('href', '/entrenamientos')
    })

    test('lista los entrenamientos del plan con su duración, calorías y enlace al detalle', () => {
        guardarPlan([itemPlan(), tabata])
        renderizar(<MiPlan />)

        expect(screen.getByText('2 entrenamientos en tu plan')).toBeInTheDocument()
        expect(items()).toHaveLength(2)
        const [fuerza] = items()
        expect(within(fuerza).getByRole('link', { name: 'Fuerza tren superior' })).toHaveAttribute('href', '/entrenamientos/fuerza-tren-superior')
        expect(within(fuerza).getByText('45 min · 185 kcal por sesión')).toBeInTheDocument()
        expect(within(fuerza).getByText('0 sesiones completadas')).toBeInTheDocument()
        expect(within(fuerza).queryByRole('button', { name: 'Deshacer última' })).not.toBeInTheDocument()
    })

    test('registrar una sesión actualiza el entrenamiento, los totales y la meta semanal', async () => {
        guardarPlan([itemPlan(), tabata])
        renderizar(<MiPlan />)
        const [fuerza, hiit] = items()

        await userEvent.click(within(fuerza).getByRole('button', { name: '✓ Registrar sesión' }))
        await userEvent.click(within(hiit).getByRole('button', { name: '✓ Registrar sesión' }))
        await userEvent.click(within(hiit).getByRole('button', { name: '✓ Registrar sesión' }))

        expect(within(fuerza).getByText('1 sesión completada')).toBeInTheDocument()
        expect(within(fuerza).getByText(/Última:/)).toBeInTheDocument()
        expect(within(hiit).getByText('2 sesiones completadas')).toBeInTheDocument()

        const resumen = within(screen.getByTestId('resumen-plan'))
        expect(resumen.getByText('Sesiones registradas').nextSibling).toHaveTextContent('3')
        expect(resumen.getByText('Tiempo entrenado').nextSibling).toHaveTextContent('1 h 25 min')
        expect(resumen.getByText('Calorías quemadas').nextSibling).toHaveTextContent('635 kcal')
        expect(resumen.getByText('3 de 4 sesiones')).toBeInTheDocument()
        expect(guardado()[1].sesiones).toHaveLength(2)
    })

    test('"Deshacer última" quita la última sesión registrada', async () => {
        guardarPlan([itemPlan({ sesiones: ['2026-12-10T10:00:00.000Z', '2026-12-11T10:00:00.000Z'] })])
        renderizar(<MiPlan />)

        await userEvent.click(screen.getByRole('button', { name: 'Deshacer última' }))

        expect(screen.getByText('1 sesión completada')).toBeInTheDocument()
        expect(guardado()[0].sesiones).toEqual(['2026-12-10T10:00:00.000Z'])
    })

    test('"Quitar" saca un entrenamiento y "Vaciar plan" deja el plan vacío', async () => {
        guardarPlan([itemPlan(), tabata])
        renderizar(<MiPlan />)

        await userEvent.click(screen.getByRole('button', { name: 'Quitar HIIT Tabata del plan' }))
        expect(items()).toHaveLength(1)
        expect(screen.getByText('1 entrenamiento en tu plan')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Vaciar plan' }))
        expect(screen.getByText(/Tu plan está vacío/)).toBeInTheDocument()
        expect(guardado()).toEqual([])
    })
})
