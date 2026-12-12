import { calcularResumen } from '../../utils/plan'
import { itemPlan } from '../../test-utils/renderizar'

// Totales del plan que muestran el inicio y la página "Mi plan"
const AHORA = Date.parse('2026-12-12T12:00:00.000Z')
const haceDias = (dias) => new Date(AHORA - dias * 24 * 60 * 60 * 1000).toISOString()

describe('calcularResumen', () => {
    test('un plan vacío tiene todos los totales en cero', () => {
        expect(calcularResumen([], AHORA)).toEqual({ entrenamientos: 0, sesiones: 0, minutos: 0, calorias: 0, sesionesSemana: 0 })
    })

    test('multiplica duración y calorías por las sesiones registradas de cada entrenamiento', () => {
        const items = [
            itemPlan({ duracion: 45, calorias: 185, sesiones: [haceDias(1), haceDias(2)] }),
            itemPlan({ id: 'hiit-tabata', duracion: 20, calorias: 225, sesiones: [haceDias(0)] }),
            itemPlan({ id: 'flexibilidad-yoga', duracion: 35, calorias: 75, sesiones: [] }),
        ]

        expect(calcularResumen(items, AHORA)).toEqual({
            entrenamientos: 3,
            sesiones: 3,
            minutos: 45 * 2 + 20,
            calorias: 185 * 2 + 225,
            sesionesSemana: 3,
        })
    })

    test('la meta semanal solo cuenta las sesiones de los últimos 7 días', () => {
        const items = [itemPlan({ sesiones: [haceDias(10), haceDias(8), haceDias(6), haceDias(1)] })]
        const resumen = calcularResumen(items, AHORA)

        expect(resumen.sesiones).toBe(4)
        expect(resumen.sesionesSemana).toBe(2)
    })
})
