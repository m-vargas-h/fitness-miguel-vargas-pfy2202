import { consultar, guardarEnCache, leerCache } from '../../api/cache'
import { VIGENCIA_CACHE } from '../../constants/api'

// Caché en memoria de la API REST: vigencia de los datos y cancelación de peticiones sin suscriptores
describe('caché de la API', () => {
    afterEach(() => jest.useRealTimers())

    test('una respuesta guardada deja de estar vigente después de VIGENCIA_CACHE', () => {
        jest.useFakeTimers()
        guardarEnCache('/prueba-vigencia', ['dato'])
        expect(leerCache('/prueba-vigencia')).toMatchObject({ datos: ['dato'], vigente: true })

        jest.advanceTimersByTime(VIGENCIA_CACHE + 1)
        expect(leerCache('/prueba-vigencia').vigente).toBe(false)
    })

    test('una ruta que nunca se pidió no está en caché', () => {
        expect(leerCache('/nunca-pedida')).toBeNull()
    })

    test('dos componentes que piden la misma ruta comparten una sola petición', () => {
        const solicitar = jest.fn(() => new Promise(() => {}))
        const primera = consultar('/prueba-compartida', solicitar)
        const segunda = consultar('/prueba-compartida', solicitar)

        expect(solicitar).toHaveBeenCalledTimes(1)
        expect(segunda.promesa).toBe(primera.promesa)
    })

    test('la petición se cancela cuando todos los componentes que la esperaban se desmontan', () => {
        jest.useFakeTimers()
        let senal
        const solicitar = jest.fn(signal => {
            senal = signal
            return new Promise(() => {})
        })

        const { liberar } = consultar('/prueba-cancelada', solicitar)
        liberar()
        liberar() // Liberar dos veces no descuenta otro suscriptor
        jest.runAllTimers()

        expect(senal.aborted).toBe(true)
        // Una nueva consulta de la misma ruta crea una petición nueva
        consultar('/prueba-cancelada', solicitar)
        expect(solicitar).toHaveBeenCalledTimes(2)
    })

    test('una petición cancelada que responde tarde no borra la petición nueva de la misma ruta', async () => {
        jest.useFakeTimers()
        let responderPrimera
        const primeraSolicitud = () => new Promise(resolver => { responderPrimera = resolver })
        const segundaSolicitud = jest.fn(() => new Promise(() => {}))

        // La primera petición queda sin suscriptores y se cancela; luego se pide de nuevo la ruta
        const primera = consultar('/prueba-tardia', primeraSolicitud)
        primera.liberar()
        jest.runAllTimers()
        const segunda = consultar('/prueba-tardia', segundaSolicitud)

        // La primera responde igual (llegó antes de cancelarse): no debe eliminar la segunda
        responderPrimera(['tarde'])
        await primera.promesa
        expect(consultar('/prueba-tardia', segundaSolicitud).promesa).toBe(segunda.promesa)
        expect(segundaSolicitud).toHaveBeenCalledTimes(1)
    })

    test('una respuesta exitosa queda guardada en caché', async () => {
        const { promesa } = consultar('/prueba-exitosa', () => Promise.resolve({ ok: true }))
        await promesa
        expect(leerCache('/prueba-exitosa').datos).toEqual({ ok: true })
    })
})
