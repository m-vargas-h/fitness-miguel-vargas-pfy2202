import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import Entrenamientos from '../../../components/pages/Entrenamientos'
import { guardarPlan, itemPlan, renderizar } from '../../../test-utils/renderizar'

// La caché REST de la app se mantiene entre las pruebas de este archivo (igual que al navegar):
// la primera prueba pide los entrenamientos a MSW y las siguientes los leen de la caché
const tarjetas = () => screen.getAllByRole('article')
const titulosVisibles = () => tarjetas().map(tarjeta => within(tarjeta).getByRole('heading', { level: 3 }).textContent)
const filtroCategorias = async () => within(await screen.findByRole('group', { name: 'Filtrar por categoría' }))

describe('Página Entrenamientos (API REST)', () => {
    test('muestra el estado de carga y luego las tarjetas con título, duración y categoría', async () => {
        renderizar(<Entrenamientos />)

        expect(screen.getByRole('status', { name: 'Cargando entrenamientos...' })).toBeInTheDocument()
        expect(await screen.findByText('9 entrenamientos encontrados')).toBeInTheDocument()
        expect(screen.queryByRole('status', { name: 'Cargando entrenamientos...' })).not.toBeInTheDocument()

        expect(tarjetas()).toHaveLength(9)
        const trote = tarjetas()[0]
        expect(within(trote).getByRole('heading', { name: 'Trote por intervalos' })).toBeInTheDocument()
        expect(within(trote).getByText('Cardio')).toBeInTheDocument()
        expect(within(trote).getByText('⏱ 30 min')).toBeInTheDocument()
        expect(within(trote).getByText('Principiante')).toBeInTheDocument()
        expect(within(trote).getByText('Zapatillas de running')).toBeInTheDocument()
        expect(within(trote).getByRole('link', { name: 'Ver ejercicios' })).toHaveAttribute('href', '/entrenamientos/cardio-trote-intervalos')
    })

    test('un entrenamiento sin equipamiento lo indica en su tarjeta', async () => {
        renderizar(<Entrenamientos />)
        const estiramiento = (await screen.findByRole('heading', { name: 'Estiramiento post entrenamiento' })).closest('article')
        expect(within(estiramiento).getByText('No requiere')).toBeInTheDocument()
    })

    test('filtra por categoría con los botones generados desde los datos', async () => {
        renderizar(<Entrenamientos />)
        const filtro = await filtroCategorias()

        expect(filtro.getAllByRole('button').map(b => b.textContent)).toEqual(['Todas', 'Cardio', 'Fuerza', 'HIIT', 'Flexibilidad'])
        expect(filtro.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true')

        await userEvent.click(filtro.getByRole('button', { name: 'Fuerza' }))

        expect(filtro.getByRole('button', { name: 'Fuerza' })).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText('3 entrenamientos encontrados')).toBeInTheDocument()
        expect(titulosVisibles()).toEqual(['Fuerza tren superior', 'Piernas y glúteos', 'Fuerza con peso corporal'])

        await userEvent.click(filtro.getByRole('button', { name: 'Todas' }))
        expect(tarjetas()).toHaveLength(9)
    })

    test('la categoría puede venir en la URL (?categoria=HIIT), como desde los accesos del inicio', async () => {
        renderizar(<Entrenamientos />, { ruta: '/entrenamientos?categoria=HIIT' })
        const filtro = await filtroCategorias()

        expect(filtro.getByRole('button', { name: 'HIIT' })).toHaveAttribute('aria-pressed', 'true')
        expect(titulosVisibles()).toEqual(['HIIT Tabata', 'HIIT quema grasa'])
    })

    test('la búsqueda no distingue tildes ni mayúsculas y busca también en la descripción', async () => {
        renderizar(<Entrenamientos />)
        const buscador = await screen.findByRole('searchbox', { name: 'Buscar entrenamiento' })

        await userEvent.type(buscador, 'GLUTEOS')
        expect(screen.getByText('1 entrenamiento encontrado')).toBeInTheDocument()
        expect(titulosVisibles()).toEqual(['Piernas y glúteos'])

        await userEvent.clear(buscador)
        await userEvent.type(buscador, 'burpees')
        expect(titulosVisibles()).toEqual(['HIIT quema grasa'])
    })

    test('ordena por menor y mayor duración', async () => {
        renderizar(<Entrenamientos />)
        const orden = await screen.findByRole('combobox', { name: 'Ordenar:' })

        await userEvent.selectOptions(orden, 'menorDuracion')
        expect(titulosVisibles()[0]).toBe('Estiramiento post entrenamiento')

        await userEvent.selectOptions(orden, 'mayorDuracion')
        expect(titulosVisibles()[0]).toBe('Fuerza tren superior')
    })

    test('combina filtro y búsqueda, y "Limpiar filtros" vuelve a mostrar todo', async () => {
        renderizar(<Entrenamientos />)
        const buscador = await screen.findByRole('searchbox')

        await userEvent.click(screen.getByRole('button', { name: 'Cardio' }))
        await userEvent.type(buscador, 'yoga')

        expect(screen.getByText('0 entrenamientos encontrados')).toBeInTheDocument()
        expect(screen.getByText('No hay entrenamientos que coincidan con los filtros seleccionados.')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))

        expect(buscador).toHaveValue('')
        expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true')
        expect(tarjetas()).toHaveLength(9)
    })

    test('las tarjetas de los entrenamientos que ya están en el plan lo indican', async () => {
        guardarPlan([itemPlan({ id: 'hiit-tabata', titulo: 'HIIT Tabata' })])
        renderizar(<Entrenamientos />)

        const tabata = (await screen.findByRole('heading', { name: 'HIIT Tabata' })).closest('article')
        expect(within(tabata).getByText('✓ En tu plan')).toBeInTheDocument()
        expect(screen.getAllByText('✓ En tu plan')).toHaveLength(1)
    })

    test('al pasar el mouse o enfocar "Ver ejercicios" no se repite la petición: el detalle ya está en caché', async () => {
        renderizar(<Entrenamientos />)
        const enlace = within((await screen.findAllByRole('article'))[0]).getByRole('link', { name: 'Ver ejercicios' })
        const fetchEspia = jest.spyOn(globalThis, 'fetch')

        await userEvent.hover(enlace)
        enlace.focus()

        expect(fetchEspia).not.toHaveBeenCalled()
        fetchEspia.mockRestore()
    })

    test('si la actualización falla, mantiene los datos y avisa que son de respaldo', async () => {
        renderizar(<Entrenamientos />)
        await screen.findByText('9 entrenamientos encontrados')

        // El servidor empieza a fallar y el usuario pide actualizar
        server.use(http.get('/api/entrenamientos', () => HttpResponse.json({}, { status: 500 })))
        await userEvent.click(screen.getByRole('button', { name: '↻ Actualizar' }))

        const aviso = await screen.findByRole('alert')
        expect(aviso).toHaveTextContent('El servidor tuvo un problema.')
        expect(aviso).toHaveTextContent(/se muestran los datos obtenidos a las/i)
        expect(tarjetas()).toHaveLength(9)

        // El servidor se recupera: al reintentar desaparece el aviso
        server.resetHandlers()
        await userEvent.click(within(aviso).getByRole('button', { name: 'Reintentar' }))
        await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
        expect(tarjetas()).toHaveLength(9)
    })
})
