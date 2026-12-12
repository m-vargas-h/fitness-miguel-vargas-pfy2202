import { pedir } from './clienteApi'
import { consultar, guardarEnCache, leerCache } from './cache'
import { ErrorApi } from './errores'
import { esEntrenamiento, esListaDe } from '../utils/validaciones'

// Rutas de la API REST de entrenamientos (servida por el mock MSW)
export const RUTAS = {
    entrenamientos: '/entrenamientos',
    entrenamiento: (id) => `/entrenamientos/${id}`,
}

// Formato esperado de la respuesta de cada ruta
const VALIDACIONES = [
    { patron: /^\/entrenamientos$/, validar: esListaDe(esEntrenamiento) },
    { patron: /^\/entrenamientos\/[^/]+$/, validar: esEntrenamiento },
]

function validarRespuesta(ruta, datos) {
    const validacion = VALIDACIONES.find(({ patron }) => patron.test(ruta))
    if (validacion && !validacion.validar(datos)) {
        throw new ErrorApi('formatoInvalido', 'Los datos recibidos no tienen la estructura esperada.')
    }
}

// Al recibir la lista de entrenamientos se guarda también cada uno por separado,
// así la página de detalle no vuelve a pedir datos que ya se tienen
const PROCESAR = {
    [RUTAS.entrenamientos]: (entrenamientos) => {
        entrenamientos.forEach(entrenamiento => guardarEnCache(RUTAS.entrenamiento(entrenamiento.id), entrenamiento))
    },
}

function solicitar(ruta, signal) {
    return pedir(ruta, signal).then(datos => {
        // Se valida antes de guardar: datos con formato inválido nunca llegan a la caché
        validarRespuesta(ruta, datos)
        PROCESAR[ruta]?.(datos)
        return datos
    })
}

export const consultarApi = (ruta) => consultar(ruta, signal => solicitar(ruta, signal))

// Pide una ruta por adelantado (por ejemplo, al pasar el mouse sobre un enlace) si no está en caché
export function precargar(ruta) {
    if (leerCache(ruta)?.vigente) return
    consultarApi(ruta).promesa.catch(() => {
        // Una precarga fallida no se muestra: la página la volverá a pedir al abrirse
    })
}

export { leerCache }
