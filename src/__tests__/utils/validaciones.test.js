import { esEjercicio, esEntrenamiento, esItemPlan, esListaDe } from '../../utils/validaciones'
import { entrenamientos } from '../../mocks/datos/entrenamientos'
import { ejercicios } from '../../mocks/datos/ejercicios'
import { itemPlan } from '../../test-utils/renderizar'

// Validaciones del formato de las respuestas: protegen la interfaz de datos incompletos
describe('validaciones', () => {
    test('todos los datos del mock tienen el formato esperado', () => {
        expect(esListaDe(esEntrenamiento)(entrenamientos)).toBe(true)
        expect(esListaDe(esEjercicio)(ejercicios)).toBe(true)
    })

    test('esListaDe rechaza lo que no es arreglo o tiene un elemento inválido', () => {
        expect(esListaDe(esEntrenamiento)({ resultado: 'estructura inesperada' })).toBe(false)
        expect(esListaDe(esEntrenamiento)([entrenamientos[0], { id: 'x' }])).toBe(false)
    })

    test.each([
        ['nulo', null],
        ['sin título', { ...entrenamientos[0], titulo: '  ' }],
        ['duración negativa', { ...entrenamientos[0], duracion: -5 }],
        ['duración decimal', { ...entrenamientos[0], duracion: 30.5 }],
        ['equipamiento que no es lista', { ...entrenamientos[0], equipamiento: 'Mancuernas' }],
    ])('esEntrenamiento rechaza un entrenamiento %s', (_caso, valor) => {
        expect(esEntrenamiento(valor)).toBe(false)
    })

    test.each([
        ['sin nombre', { ...ejercicios[0], nombre: '' }],
        ['con una medida desconocida', { ...ejercicios[0], medida: 'kilos' }],
        ['sin calorías', { ...ejercicios[0], calorias: undefined }],
    ])('esEjercicio rechaza un ejercicio %s', (_caso, valor) => {
        expect(esEjercicio(valor)).toBe(false)
    })

    test('esItemPlan exige sesiones como lista de fechas en texto', () => {
        expect(esItemPlan(itemPlan({ sesiones: ['2026-12-12T10:00:00.000Z'] }))).toBe(true)
        expect(esItemPlan(itemPlan({ sesiones: 3 }))).toBe(false)
        expect(esItemPlan(itemPlan({ calorias: 'muchas' }))).toBe(false)
        expect(esItemPlan(undefined)).toBe(false)
    })
})
