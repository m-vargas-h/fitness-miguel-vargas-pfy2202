// Devuelve "1 ejercicio" / "3 ejercicios"
export const pluralizar = (cantidad, singular, plural) => `${cantidad} ${cantidad === 1 ? singular : plural}`

// Minutos en texto: "45 min" o "1 h 30 min"
export function formatearDuracion(minutos) {
    if (minutos < 60) return `${minutos} min`
    const horas = Math.floor(minutos / 60)
    const resto = minutos % 60
    return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`
}

// Series por repeticiones o por tiempo: "4 × 10 rep." / "3 × 40 s"
export const formatearSeries = ({ series, repeticiones, medida }) =>
    `${series} × ${repeticiones} ${medida === 'segundos' ? 's' : 'rep.'}`

// Fecha y hora de una sesión registrada (texto ISO) en formato local de Chile
export const formatearFechaHora = (fechaIso) =>
    new Date(fechaIso).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

// Suma de un campo numérico en una lista (por ejemplo, calorías de los ejercicios)
export const sumar = (lista, campo) => lista.reduce((total, elemento) => total + elemento[campo], 0)
