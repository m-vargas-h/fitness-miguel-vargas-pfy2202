import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, graphql, http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import { RUTAS, consultarApi } from '../../../api/entrenamientosApi'
import { VIGENCIA_CACHE } from '../../../constants/api'
import { CLAVE_PLAN } from '../../../constants/plan'
import AppRoutes from '../../../routes/AppRoutes'
import { renderizar } from '../../../test-utils/renderizar'

// Se renderiza AppRoutes en /entrenamientos/:entrenamientoId para que useParams entregue el id, como en la app real.
// Los datos generales llegan por REST y los ejercicios por GraphQL, ambos desde MSW.
const abrirEntrenamiento = async (id = 'fuerza-tren-superior') => {
    renderizar(<AppRoutes />, { ruta: `/entrenamientos/${id}` })
    return screen.findByRole('heading', { level: 2 })
}
const filasEjercicios = () => within(screen.getByTestId('tabla-ejercicios')).getAllByRole('row').slice(1, -1)

describe('Página DetalleEntrenamiento', () => {
    test('muestra el entrenamiento (REST) y sus ejercicios con series, descanso y calorías (GraphQL)', async () => {
        renderizar(<AppRoutes />, { ruta: '/entrenamientos/fuerza-tren-superior' })

        // Primero aparece el indicador de carga del entrenamiento y luego sus datos
        expect(await screen.findByText('Cargando entrenamiento...')).toBeInTheDocument()
        expect(await screen.findByRole('heading', { level: 2, name: 'Fuerza tren superior' })).toBeInTheDocument()
        expect(screen.getByText('45 min · Nivel intermedio')).toBeInTheDocument()
        expect(screen.getByText('Rutina de empuje y tracción para pecho, espalda, hombros y brazos.')).toBeInTheDocument()
        expect(screen.getByText('Mancuernas')).toBeInTheDocument()
        expect(within(screen.getByRole('navigation', { name: 'Ruta de navegación' })).getByRole('link', { name: 'Entrenamientos' }))
            .toHaveAttribute('href', '/entrenamientos')

        // Mientras responde la consulta GraphQL se ve su indicador de carga
        expect(screen.getByText('Cargando ejercicios...')).toBeInTheDocument()
        expect(await screen.findByText('4 ejercicios')).toBeInTheDocument()

        const [press, remo] = filasEjercicios()
        expect(within(press).getByText('Press de banca con mancuernas')).toBeInTheDocument()
        expect(within(press).getByText('Pecho')).toBeInTheDocument()
        expect(within(press).getByText('4 × 10 rep.')).toBeInTheDocument()
        expect(within(press).getByText('90 s')).toBeInTheDocument()
        expect(within(press).getByText('60 kcal')).toBeInTheDocument()
        expect(within(remo).getByText('4 × 12 rep.')).toBeInTheDocument()
        expect(screen.getByTestId('total-calorias')).toHaveTextContent('185 kcal')
    })

    test('los ejercicios por tiempo se muestran en segundos y sin descanso cuando corresponde', async () => {
        await abrirEntrenamiento('cardio-trote-intervalos')
        await screen.findByText('3 ejercicios')

        const [calentamiento] = filasEjercicios()
        expect(within(calentamiento).getByText('1 × 300 s')).toBeInTheDocument()
        expect(within(calentamiento).getByText('Sin descanso')).toBeInTheDocument()
    })

    test('un entrenamiento sin equipamiento ni ejercicios muestra sus mensajes', async () => {
        await abrirEntrenamiento('flexibilidad-estiramientos')

        expect(screen.getByText('No requiere equipamiento.')).toBeInTheDocument()
        expect(await screen.findByText('Este entrenamiento aún no tiene ejercicios registrados.')).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: '+ Agregar a mi plan' })).not.toBeInTheDocument()
    })

    test('"Agregar a mi plan" guarda el entrenamiento con sus calorías y actualiza el menú', async () => {
        await abrirEntrenamiento('hiit-tabata')
        await screen.findByText('3 ejercicios')

        await userEvent.click(screen.getByRole('button', { name: '+ Agregar a mi plan' }))

        expect(screen.getByText('✓ Este entrenamiento está en tu plan')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Ir a mi plan →' })).toHaveAttribute('href', '/mi-plan')
        expect(screen.getByLabelText('1 entrenamientos en tu plan')).toBeInTheDocument()
        expect(JSON.parse(localStorage.getItem(CLAVE_PLAN))).toEqual([
            { id: 'hiit-tabata', titulo: 'HIIT Tabata', categoria: 'HIIT', duracion: 20, calorias: 225, sesiones: [] },
        ])
    })

    test('un entrenamiento inexistente muestra "No encontramos lo que buscas" sin opción de reintentar', async () => {
        renderizar(<AppRoutes />, { ruta: '/entrenamientos/no-existe' })

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('No encontramos lo que buscas')
        expect(alerta).toHaveTextContent('El entrenamiento "no-existe" no existe')
        expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
        expect(within(alerta).getByRole('link', { name: 'Volver a entrenamientos' })).toHaveAttribute('href', '/entrenamientos')
    })

    test('si falla la API REST se puede reintentar hasta cargar el entrenamiento', async () => {
        server.use(http.get('/api/entrenamientos/:id', () => HttpResponse.json({}, { status: 503 })))
        renderizar(<AppRoutes />, { ruta: '/entrenamientos/flexibilidad-yoga' })

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('El servidor tuvo un problema')

        server.resetHandlers()
        await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByRole('heading', { level: 2, name: 'Yoga para principiantes' })).toBeInTheDocument()
    })
})

describe('Errores de la API GraphQL en DetalleEntrenamiento', () => {
    // Cada caso reemplaza solo la consulta ObtenerEjercicios; el entrenamiento (REST) sigue respondiendo normal
    test.each([
        ['error 500', () => HttpResponse.json({}, { status: 500 }), 'El servidor tuvo un problema'],
        ['falla de red', () => HttpResponse.error(), 'Sin conexión con el servidor'],
        ['arreglo "errors" del servidor GraphQL', () => HttpResponse.json({ errors: [{ message: 'Consulta inválida' }] }), 'Ocurrió un error inesperado'],
        ['respuesta sin "data" ni "errors"', () => HttpResponse.json({ resultado: 'estructura inesperada' }), 'Respuesta con formato inválido'],
        ['ejercicios con datos incompletos', () => HttpResponse.json({ data: { ejercicios: [{ __typename: 'Ejercicio', id: 'x' }] } }), 'Respuesta con formato inválido'],
    ])('%s', async (_caso, respuesta, titulo) => {
        server.use(graphql.query('ObtenerEjercicios', respuesta))
        await abrirEntrenamiento()

        expect(await screen.findByRole('alert')).toHaveTextContent(titulo)
    })

    test('un entrenamiento que GraphQL no reconoce informa NOT_FOUND', async () => {
        // El entrenamiento existe en REST, pero el handler GraphQL responde que no existe
        server.use(graphql.query('ObtenerEjercicios', () => HttpResponse.json({
            errors: [{ message: 'El entrenamiento "fuerza-tren-superior" no existe', extensions: { code: 'NOT_FOUND' } }],
        })))
        await abrirEntrenamiento()

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('No encontramos lo que buscas')
        expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    })

    test('"Reintentar" vuelve a ejecutar la consulta GraphQL', async () => {
        server.use(graphql.query('ObtenerEjercicios', () => HttpResponse.json({}, { status: 500 })))
        await abrirEntrenamiento()
        const alerta = await screen.findByRole('alert')

        server.resetHandlers()
        await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByText('4 ejercicios')).toBeInTheDocument()
    })

    test('"↻ Actualizar" vuelve a pedir los ejercicios y muestra el indicador mientras llegan', async () => {
        await abrirEntrenamiento()
        await screen.findByText('4 ejercicios')

        // La nueva respuesta tarda un poco para poder ver el indicador mientras se actualiza
        server.use(graphql.query('ObtenerEjercicios', async () => {
            await delay(150)
            return HttpResponse.json({ data: { ejercicios: [] } })
        }))
        await userEvent.click(screen.getByRole('button', { name: '↻ Actualizar' }))

        expect(await screen.findByText('Actualizando...')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: '↻ Actualizar' })).toBeDisabled()
        // Llegan los datos nuevos (sin ejercicios) y reemplazan la tabla
        expect(await screen.findByText('Este entrenamiento aún no tiene ejercicios registrados.')).toBeInTheDocument()
    })

    test('si "↻ Actualizar" falla, se muestra el error de GraphQL y se puede reintentar', async () => {
        await abrirEntrenamiento()
        await screen.findByText('4 ejercicios')

        // La consulta ya cargó; ahora el servidor GraphQL falla al actualizar
        server.use(graphql.query('ObtenerEjercicios', () => HttpResponse.json({}, { status: 500 })))
        await userEvent.click(screen.getByRole('button', { name: '↻ Actualizar' }))

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('El servidor tuvo un problema')

        server.resetHandlers()
        await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
        expect(await screen.findByText('4 ejercicios')).toBeInTheDocument()
    })

    test('un entrenamiento que GraphQL no reconoce, con el handler original (el id no existe en el mock)', async () => {
        // REST responde un entrenamiento que no está en los datos del mock: GraphQL usa su propio error NOT_FOUND
        server.use(http.get('/api/entrenamientos/:id', () => HttpResponse.json({
            id: 'solo-rest', titulo: 'Solo en REST', categoria: 'Cardio', duracion: 10, nivel: 'Principiante', descripcion: 'Prueba', equipamiento: [],
        })))
        await abrirEntrenamiento('solo-rest')

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('El entrenamiento "solo-rest" no existe')
    })
})

describe('DetalleEntrenamiento con datos en caché vencidos', () => {
    afterEach(() => jest.restoreAllMocks())

    test('si la actualización falla, muestra los datos guardados con un aviso de respaldo', async () => {
        // La lista guarda cada entrenamiento en caché; luego el tiempo avanza más allá de su vigencia
        await consultarApi(RUTAS.entrenamientos).promesa
        const ahora = Date.now()
        jest.spyOn(Date, 'now').mockReturnValue(ahora + VIGENCIA_CACHE + 1000)
        server.use(http.get('/api/entrenamientos/:id', () => HttpResponse.json({}, { status: 500 })))

        renderizar(<AppRoutes />, { ruta: '/entrenamientos/hiit-quemagrasa' })

        // Se muestran de inmediato los datos guardados mientras se intenta actualizar
        expect(await screen.findByRole('heading', { level: 2, name: 'HIIT quema grasa' })).toBeInTheDocument()
        expect(screen.getByText('Actualizando...')).toBeInTheDocument()

        const aviso = await screen.findByText(/porque no se pudo actualizar la información/)
        expect(aviso.closest('[role=alert]')).toHaveTextContent('El servidor tuvo un problema.')
        expect(screen.getByRole('heading', { level: 2, name: 'HIIT quema grasa' })).toBeInTheDocument()
    })
})
