import { formatearDuracion, formatearFechaHora, formatearSeries, pluralizar, sumar } from '../../utils/formato'

// Funciones de formato usadas en las tarjetas, el detalle y el plan
describe('formato', () => {
    test('pluralizar usa el singular solo con 1', () => {
        expect(pluralizar(1, 'ejercicio', 'ejercicios')).toBe('1 ejercicio')
        expect(pluralizar(0, 'ejercicio', 'ejercicios')).toBe('0 ejercicios')
        expect(pluralizar(4, 'ejercicio', 'ejercicios')).toBe('4 ejercicios')
    })

    test.each([
        [15, '15 min'],
        [60, '1 h'],
        [90, '1 h 30 min'],
        [130, '2 h 10 min'],
    ])('formatearDuracion(%i) = "%s"', (minutos, esperado) => {
        expect(formatearDuracion(minutos)).toBe(esperado)
    })

    test('formatearSeries distingue repeticiones de segundos', () => {
        expect(formatearSeries({ series: 4, repeticiones: 10, medida: 'repeticiones' })).toBe('4 × 10 rep.')
        expect(formatearSeries({ series: 3, repeticiones: 40, medida: 'segundos' })).toBe('3 × 40 s')
    })

    test('formatearFechaHora muestra día, mes y hora en formato chileno', () => {
        const texto = formatearFechaHora('2026-12-12T15:30:00')
        expect(texto).toMatch(/12/)
        expect(texto).toMatch(/dic/)
        expect(texto).toMatch(/30/)
    })

    test('sumar suma un campo numérico de la lista', () => {
        expect(sumar([{ calorias: 60 }, { calorias: 55 }, { calorias: 70 }], 'calorias')).toBe(185)
        expect(sumar([], 'calorias')).toBe(0)
    })
})
