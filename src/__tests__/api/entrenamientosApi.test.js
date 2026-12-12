import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { RUTAS, consultarApi, leerCache, precargar } from '../../api/entrenamientosApi'

// Precarga de entrenamientos (al pasar el mouse sobre un enlace), caché por elemento y validación del formato
describe('API de entrenamientos', () => {
    test('al recibir la lista se guarda también cada entrenamiento por separado', async () => {
        await consultarApi(RUTAS.entrenamientos).promesa
        expect(leerCache(RUTAS.entrenamiento('flexibilidad-yoga')).datos).toMatchObject({ titulo: 'Yoga para principiantes' })
    })

    test('si el entrenamiento ya está en caché, precargar no vuelve a pedirlo', () => {
        const fetchEspia = jest.spyOn(globalThis, 'fetch')
        precargar(RUTAS.entrenamiento('flexibilidad-yoga'))
        expect(fetchEspia).not.toHaveBeenCalled()
        fetchEspia.mockRestore()
    })

    test('una precarga fallida no lanza errores', async () => {
        server.use(http.get('/api/entrenamientos/:id', () => HttpResponse.json({}, { status: 500 })))
        expect(() => precargar(RUTAS.entrenamiento('otro-id'))).not.toThrow()
        await expect(consultarApi(RUTAS.entrenamiento('otro-id')).promesa).rejects.toMatchObject({ tipo: 'servidor' })
    })

    test('un entrenamiento con formato inválido se rechaza y no se guarda en caché', async () => {
        server.use(http.get('/api/entrenamientos/:id', () => HttpResponse.json({ id: 'roto', titulo: 'Sin duración' })))
        await expect(consultarApi(RUTAS.entrenamiento('roto')).promesa).rejects.toMatchObject({ tipo: 'formatoInvalido' })
        expect(leerCache(RUTAS.entrenamiento('roto'))).toBeNull()
    })
})
