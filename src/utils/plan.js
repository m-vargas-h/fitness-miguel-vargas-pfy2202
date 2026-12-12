const SEMANA_MS = 7 * 24 * 60 * 60 * 1000

// Totales del plan: sesiones, minutos y calorías acumuladas, y sesiones de los últimos 7 días
export function calcularResumen(items, ahora = Date.now()) {
    return items.reduce((resumen, item) => {
        const sesiones = item.sesiones.length
        return {
            entrenamientos: resumen.entrenamientos + 1,
            sesiones: resumen.sesiones + sesiones,
            minutos: resumen.minutos + item.duracion * sesiones,
            calorias: resumen.calorias + item.calorias * sesiones,
            sesionesSemana: resumen.sesionesSemana
                + item.sesiones.filter(fecha => ahora - Date.parse(fecha) < SEMANA_MS).length,
        }
    }, { entrenamientos: 0, sesiones: 0, minutos: 0, calorias: 0, sesionesSemana: 0 })
}
