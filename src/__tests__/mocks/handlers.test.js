import { pedir } from '../../api/clienteApi'
import { cambiarEscenario } from '../../mocks/escenario'

// Escenarios del simulador aplicados por los handlers de MSW (src/mocks/handlers.js)
const pedirSinCancelar = (ruta) => pedir(ruta, new AbortController().signal)

describe('handlers de MSW según el escenario elegido', () => {
    test('"error500" responde 500 en todas las rutas', async () => {
        cambiarEscenario('error500')
        await expect(pedirSinCancelar('/entrenamientos')).rejects.toMatchObject({ tipo: 'servidor', status: 500 })
        await expect(pedirSinCancelar('/entrenamientos/hiit-tabata')).rejects.toMatchObject({ tipo: 'servidor' })
    })

    test('"lento" demora la respuesta más que el tiempo de espera del cliente', async () => {
        jest.useFakeTimers()
        cambiarEscenario('lento')

        // Se espera la respuesta del handler directamente para controlar el reloj
        let respondida = false
        const promesa = fetch('http://localhost/api/entrenamientos').then(respuesta => {
            respondida = true
            return respuesta
        })

        await jest.advanceTimersByTimeAsync(5000)
        expect(respondida).toBe(false)

        await jest.advanceTimersByTimeAsync(3000)
        expect((await promesa).status).toBe(200)
        jest.useRealTimers()
    })
})
