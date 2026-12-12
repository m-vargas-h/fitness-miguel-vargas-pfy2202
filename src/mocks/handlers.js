import { http, graphql, HttpResponse, delay } from 'msw'
import { entrenamientos } from './datos/entrenamientos'
import { ejercicios } from './datos/ejercicios'
import { obtenerEscenario } from './escenario'

// En las pruebas (Jest define NODE_ENV = 'test') se responde sin retraso para que corran rápido
const EN_PRUEBAS = globalThis.process?.env?.NODE_ENV === 'test'

// Retraso simulado del servidor (ms) para poder ver los indicadores de carga
const RETRASO = EN_PRUEBAS ? 0 : 600
// Retraso del escenario "lento": supera el tiempo de espera del cliente
const RETRASO_LENTO = 8000

const noEncontrado = (mensaje) => HttpResponse.json({ mensaje }, { status: 404 })

// Envuelve cada handler para aplicar el escenario elegido en el simulador
const conEscenario = (resolver) => async (info) => {
    const escenario = obtenerEscenario()

    if (escenario === 'sinConexion') return HttpResponse.error()

    await delay(escenario === 'lento' ? RETRASO_LENTO : RETRASO)

    if (escenario === 'error500') {
        return HttpResponse.json({ mensaje: 'Error interno del servidor' }, { status: 500 })
    }
    if (escenario === 'formatoInvalido') {
        // Respuesta 200 con una estructura distinta a la esperada por el frontend
        return HttpResponse.json({ resultado: 'estructura inesperada' })
    }
    return resolver(info)
}

// API REST: entrenamientos (título, duración, categoría, nivel y equipamiento)
const handlersRest = [
    // GET /api/entrenamientos -> lista de entrenamientos disponibles
    http.get('/api/entrenamientos', conEscenario(() => HttpResponse.json(entrenamientos))),

    // GET /api/entrenamientos/:id -> un entrenamiento
    http.get('/api/entrenamientos/:id', conEscenario(({ params }) => {
        const entrenamiento = entrenamientos.find(e => e.id === params.id)
        if (!entrenamiento) return noEncontrado(`El entrenamiento "${params.id}" no existe`)
        return HttpResponse.json(entrenamiento)
    })),
]

// Error GraphQL: se responde con estado 200 y el arreglo "errors", como lo hace un servidor GraphQL real
const entrenamientoNoEncontrado = (entrenamientoId) => HttpResponse.json({
    errors: [{ message: `El entrenamiento "${entrenamientoId}" no existe`, extensions: { code: 'NOT_FOUND' } }],
})

// API GraphQL: detalle de los ejercicios de un entrenamiento
const handlersGraphql = [
    // Consulta: ObtenerEjercicios($entrenamientoId: ID!) { ejercicios(entrenamientoId: $entrenamientoId) { ... } }
    graphql.query('ObtenerEjercicios', conEscenario(({ variables }) => {
        const { entrenamientoId } = variables
        if (!entrenamientos.some(e => e.id === entrenamientoId)) return entrenamientoNoEncontrado(entrenamientoId)

        // Se quita entrenamientoId (no es parte del esquema) y se agrega __typename para la caché de Apollo
        const lista = ejercicios
            .filter(ejercicio => ejercicio.entrenamientoId === entrenamientoId)
            .map(({ entrenamientoId: _id, ...ejercicio }) => ({ __typename: 'Ejercicio', ...ejercicio }))

        return HttpResponse.json({ data: { ejercicios: lista } })
    })),
]

export const handlers = [...handlersRest, ...handlersGraphql]
