import { META_SEMANAL } from '../constants/plan'
import { formatearDuracion } from '../utils/formato'

// Indicadores del plan: sesiones, tiempo y calorías acumuladas, y avance de la meta semanal
function ResumenPlan({ resumen }) {
    const { sesiones, minutos, calorias, sesionesSemana } = resumen
    const avance = Math.min(100, Math.round((sesionesSemana / META_SEMANAL) * 100))

    const indicadores = [
        { etiqueta: 'Sesiones registradas', valor: sesiones },
        { etiqueta: 'Tiempo entrenado', valor: formatearDuracion(minutos) },
        { etiqueta: 'Calorías quemadas', valor: `${calorias} kcal` },
    ]

    return (
        <section aria-label="Resumen del plan" data-testid="resumen-plan" className="tarjeta p-5">
            <dl className="mb-5 grid gap-4 sm:grid-cols-3">
                {indicadores.map(({ etiqueta, valor }) => (
                    <div key={etiqueta} className="rounded-md bg-marca-50 p-4 text-center">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-marca-800">{etiqueta}</dt>
                        <dd className="text-2xl font-bold text-marca-900">{valor}</dd>
                    </div>
                ))}
            </dl>

            <p className="mb-2 flex justify-between text-sm">
                <span>Meta semanal</span>
                <span data-testid="meta-semanal">{Math.min(sesionesSemana, META_SEMANAL)} de {META_SEMANAL} sesiones</span>
            </p>
            <div
                role="progressbar"
                aria-label="Avance de la meta semanal"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={avance}
                className="h-3 w-full overflow-hidden rounded-full bg-gray-200"
            >
                <div className="h-full rounded-full bg-marca-600 transition-all" style={{ width: `${avance}%` }} />
            </div>
            {sesionesSemana >= META_SEMANAL && (
                <p className="mt-2 text-sm font-semibold text-green-700">¡Cumpliste tu meta de la semana!</p>
            )}
        </section>
    )
}

export default ResumenPlan
