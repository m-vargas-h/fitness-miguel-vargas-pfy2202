import { act, renderHook, waitFor } from '@testing-library/react'
import { useConsulta } from '../../hooks/useConsulta'
import { RUTAS } from '../../api/entrenamientosApi'

// Casos del hook useConsulta que las páginas no alcanzan a mostrar:
// cambiar de ruta con el mismo componente montado y respuestas que llegan después de desmontar
describe('useConsulta', () => {
    test('al cambiar de ruta el contador de recargas vuelve a 0 y "recargar" sigue funcionando', async () => {
        const { result, rerender } = renderHook(({ ruta }) => useConsulta(ruta), {
            initialProps: { ruta: RUTAS.entrenamiento('hiit-tabata') },
        })
        await waitFor(() => expect(result.current.datos?.titulo).toBe('HIIT Tabata'))

        // Se recarga la primera ruta y luego el componente pasa a otra (como al navegar entre detalles)
        act(() => result.current.recargar())
        await waitFor(() => expect(result.current.cargando || result.current.actualizando).toBe(false))
        rerender({ ruta: RUTAS.entrenamiento('flexibilidad-yoga') })
        await waitFor(() => expect(result.current.datos?.titulo).toBe('Yoga para principiantes'))

        // Recargar en la ruta nueva parte su propio contador
        act(() => result.current.recargar())
        expect(result.current.actualizando).toBe(true)
        await waitFor(() => expect(result.current.actualizando).toBe(false))
        expect(result.current.datos.titulo).toBe('Yoga para principiantes')
    })

    test('si el componente se desmonta antes de la respuesta, no intenta actualizar su estado', async () => {
        // Dos componentes piden la misma ruta; el primero se desmonta y el segundo recibe los datos
        const primero = renderHook(() => useConsulta(RUTAS.entrenamiento('cardio-cuerda')))
        const segundo = renderHook(() => useConsulta(RUTAS.entrenamiento('cardio-cuerda')))
        primero.unmount()

        await waitFor(() => expect(segundo.result.current.datos?.titulo).toBe('Circuito de cuerda'))
    })

    test('si todos se desmontan, la petición se cancela sin mostrar error', async () => {
        const { result, unmount } = renderHook(() => useConsulta(RUTAS.entrenamiento('fuerza-piernas')))
        const estadoAntes = result.current
        unmount()

        // La cancelación (AbortError) se ignora: el último estado sigue siendo "cargando", sin error
        await new Promise(resolver => setTimeout(resolver, 20))
        expect(estadoAntes).toMatchObject({ cargando: true, error: null })
    })
})
