import { Link } from 'react-router'
import { RUTAS, precargar } from '../api/entrenamientosApi'
import { usePlan } from '../hooks/usePlan'
import { formatearDuracion } from '../utils/formato'
import EtiquetaCategoria from './EtiquetaCategoria'

// Tarjeta de un entrenamiento: categoría, título, duración, nivel, descripción y equipamiento
function TarjetaEntrenamiento({ entrenamiento }) {
    const { id, titulo, categoria, duracion, nivel, descripcion, equipamiento } = entrenamiento
    const { estaEnPlan } = usePlan()
    // Al pasar el mouse (o enfocar con teclado) se pide el entrenamiento por adelantado
    const precargarEntrenamiento = () => precargar(RUTAS.entrenamiento(id))

    return (
        <article data-testid="tarjeta-entrenamiento" className="tarjeta flex flex-col p-5 transition-shadow hover:border-marca-300 hover:shadow-md">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <EtiquetaCategoria categoria={categoria} />
                {estaEnPlan(id) && (
                    <span className="text-xs font-semibold text-marca-700">✓ En tu plan</span>
                )}
            </div>

            <h3 className="text-lg font-semibold">{titulo}</h3>
            <p className="mb-2 text-sm text-gray-600">
                <span>⏱ {formatearDuracion(duracion)}</span>
                {' · '}
                <span>{nivel}</span>
            </p>
            <p className="mb-3 text-sm text-gray-700">{descripcion}</p>
            <p className="mb-4 text-xs text-gray-500">
                <span className="font-semibold">Equipamiento:</span>{' '}
                {equipamiento.length > 0 ? equipamiento.join(', ') : 'No requiere'}
            </p>

            <Link
                to={`/entrenamientos/${id}`}
                onMouseEnter={precargarEntrenamiento}
                onFocus={precargarEntrenamiento}
                className="btn btn-primario mt-auto"
            >
                Ver ejercicios
            </Link>
        </article>
    )
}

export default TarjetaEntrenamiento
