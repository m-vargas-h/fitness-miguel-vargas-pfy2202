import { ESCENARIOS, cambiarEscenario, obtenerEscenario } from '../../mocks/escenario'

// Escenario del backend mock elegido en el simulador del pie de página
describe('escenario del backend mock', () => {
    test('parte en el escenario normal', () => {
        expect(obtenerEscenario()).toBe('normal')
    })

    test('cambia el escenario y lo guarda en sessionStorage', () => {
        cambiarEscenario('error500')
        expect(obtenerEscenario()).toBe('error500')
        expect(sessionStorage.getItem('escenario-mock')).toBe('error500')
    })

    test('ignora un escenario que no existe', () => {
        cambiarEscenario('sinConexion')
        cambiarEscenario('inventado')
        expect(obtenerEscenario()).toBe('sinConexion')
    })

    test('ofrece los cinco escenarios del simulador', () => {
        expect(Object.keys(ESCENARIOS)).toEqual(['normal', 'error500', 'sinConexion', 'lento', 'formatoInvalido'])
    })
})

// El módulo lee sessionStorage al cargarse: se vuelve a importar en aislamiento para cada caso
describe('escenario guardado al recargar la página', () => {
    afterEach(() => jest.restoreAllMocks())

    const cargarModulo = () => {
        let modulo
        jest.isolateModules(() => { modulo = jest.requireActual('../../mocks/escenario') })
        return modulo
    }

    test('recupera el escenario guardado en sessionStorage', () => {
        sessionStorage.setItem('escenario-mock', 'lento')
        expect(cargarModulo().obtenerEscenario()).toBe('lento')
    })

    test('un valor guardado que no es un escenario vuelve a "normal"', () => {
        sessionStorage.setItem('escenario-mock', 'inventado')
        expect(cargarModulo().obtenerEscenario()).toBe('normal')
    })

    test('sin acceso a sessionStorage parte en "normal" y el cambio dura en memoria', () => {
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Bloqueado') })
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Bloqueado') })
        const { obtenerEscenario, cambiarEscenario } = cargarModulo()

        expect(obtenerEscenario()).toBe('normal')
        cambiarEscenario('error500')
        expect(obtenerEscenario()).toBe('error500')
    })
})
