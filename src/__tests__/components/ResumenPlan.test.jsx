import { render, screen } from '@testing-library/react'
import ResumenPlan from '../../components/ResumenPlan'

// Indicadores del plan y barra de avance de la meta semanal (4 sesiones)
const resumen = (datos) => ({ entrenamientos: 1, sesiones: 0, minutos: 0, calorias: 0, sesionesSemana: 0, ...datos })

describe('ResumenPlan', () => {
    test('muestra sesiones, tiempo y calorías acumuladas', () => {
        render(<ResumenPlan resumen={resumen({ sesiones: 3, minutos: 130, calorias: 600, sesionesSemana: 3 })} />)

        expect(screen.getByText('Sesiones registradas').nextSibling).toHaveTextContent('3')
        expect(screen.getByText('Tiempo entrenado').nextSibling).toHaveTextContent('2 h 10 min')
        expect(screen.getByText('Calorías quemadas').nextSibling).toHaveTextContent('600 kcal')
        expect(screen.getByText('3 de 4 sesiones')).toBeInTheDocument()
        expect(screen.getByRole('progressbar', { name: 'Avance de la meta semanal' })).toHaveAttribute('aria-valuenow', '75')
        expect(screen.queryByText('¡Cumpliste tu meta de la semana!')).not.toBeInTheDocument()
    })

    test('al cumplir la meta la barra se completa y no supera el 100 %', () => {
        render(<ResumenPlan resumen={resumen({ sesiones: 6, sesionesSemana: 6 })} />)

        expect(screen.getByText('4 de 4 sesiones')).toBeInTheDocument()
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
        expect(screen.getByText('¡Cumpliste tu meta de la semana!')).toBeInTheDocument()
    })
})
