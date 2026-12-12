import { act, renderHook } from '@testing-library/react'
import { PlanProvider } from '../../context/PlanProvider'
import { usePlan } from '../../hooks/usePlan'
import { CLAVE_PLAN } from '../../constants/plan'
import { guardarPlan, itemPlan } from '../../test-utils/renderizar'
import { entrenamientos } from '../../mocks/datos/entrenamientos'

// Pruebas del estado global del plan de entrenamiento (Context) usando el hook usePlan
const usarPlan = () => renderHook(() => usePlan(), { wrapper: PlanProvider })
const guardado = () => JSON.parse(localStorage.getItem(CLAVE_PLAN))

const tabata = entrenamientos.find(e => e.id === 'hiit-tabata')
const yoga = entrenamientos.find(e => e.id === 'flexibilidad-yoga')

describe('PlanProvider / usePlan', () => {
    afterEach(() => jest.restoreAllMocks())

    test('usePlan fuera del proveedor lanza un error descriptivo', () => {
        jest.spyOn(console, 'error').mockImplementation(() => {})
        expect(() => renderHook(() => usePlan())).toThrow('usePlan debe usarse dentro de PlanProvider')
    })

    test('parte con un plan vacío', () => {
        const { result } = usarPlan()
        expect(result.current.items).toEqual([])
        expect(result.current.resumen.entrenamientos).toBe(0)
        expect(result.current.estaEnPlan('hiit-tabata')).toBe(false)
    })

    test('agregar guarda solo los datos necesarios del entrenamiento y no lo duplica', () => {
        const { result } = usarPlan()

        act(() => result.current.agregar(tabata, 225))
        act(() => result.current.agregar(tabata, 225))

        expect(result.current.items).toEqual([
            { id: 'hiit-tabata', titulo: 'HIIT Tabata', categoria: 'HIIT', duracion: 20, calorias: 225, sesiones: [] },
        ])
        expect(result.current.estaEnPlan('hiit-tabata')).toBe(true)
        expect(guardado()).toHaveLength(1)
    })

    test('registrar y deshacer sesiones solo afecta al entrenamiento indicado', () => {
        const { result } = usarPlan()
        act(() => {
            result.current.agregar(tabata, 225)
            result.current.agregar(yoga, 75)
        })

        act(() => result.current.registrarSesion('hiit-tabata'))
        act(() => result.current.registrarSesion('hiit-tabata'))
        expect(result.current.items[0].sesiones).toHaveLength(2)
        expect(result.current.items[1].sesiones).toHaveLength(0)
        expect(result.current.resumen).toMatchObject({ sesiones: 2, minutos: 40, calorias: 450, sesionesSemana: 2 })

        act(() => result.current.deshacerSesion('hiit-tabata'))
        expect(result.current.items[0].sesiones).toHaveLength(1)
        expect(guardado()[0].sesiones).toHaveLength(1)
    })

    test('quitar y vaciar eliminan entrenamientos del plan', () => {
        const { result } = usarPlan()
        act(() => {
            result.current.agregar(tabata, 225)
            result.current.agregar(yoga, 75)
        })

        act(() => result.current.quitar('hiit-tabata'))
        expect(result.current.items.map(item => item.id)).toEqual(['flexibilidad-yoga'])

        act(() => result.current.vaciar())
        expect(result.current.items).toEqual([])
        expect(guardado()).toEqual([])
    })

    test('recupera el plan guardado y descarta los elementos con formato inválido', () => {
        guardarPlan([itemPlan({ sesiones: ['2026-12-01T10:00:00.000Z'] }), { id: 'roto' }])
        const { result } = usarPlan()

        expect(result.current.items).toHaveLength(1)
        expect(result.current.items[0].sesiones).toEqual(['2026-12-01T10:00:00.000Z'])
    })

    test('un plan guardado corrupto o que no es lista se ignora', () => {
        localStorage.setItem(CLAVE_PLAN, '{no es json')
        expect(usarPlan().result.current.items).toEqual([])

        localStorage.setItem(CLAVE_PLAN, JSON.stringify({ id: 'objeto' }))
        expect(usarPlan().result.current.items).toEqual([])
    })

    test('si localStorage no permite guardar, el plan sigue funcionando en memoria', () => {
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError')
        })
        const { result } = usarPlan()

        act(() => result.current.agregar(tabata, 225))

        expect(result.current.items).toHaveLength(1)
    })
})
