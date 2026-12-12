import { Link } from 'react-router'
import { usePlan } from '../../hooks/usePlan'
import { formatearDuracion, formatearFechaHora, pluralizar } from '../../utils/formato'
import Boton from '../Boton'
import EtiquetaCategoria from '../EtiquetaCategoria'
import ResumenPlan from '../ResumenPlan'

// Fila de un entrenamiento del plan con sus sesiones registradas y acciones
function ItemPlan({ item, onRegistrar, onDeshacer, onQuitar }) {
    const { id, titulo, categoria, duracion, calorias, sesiones } = item
    const ultima = sesiones.at(-1)

    return (
        <li data-testid="item-plan" className="tarjeta flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold">
                        <Link to={`/entrenamientos/${id}`} className="hover:underline">{titulo}</Link>
                    </h3>
                    <EtiquetaCategoria categoria={categoria} />
                </div>
                <p className="text-sm text-gray-600">{formatearDuracion(duracion)} · {calorias} kcal por sesión</p>
                <p className="text-sm">
                    <span data-testid="sesiones-item" className="font-semibold">
                        {pluralizar(sesiones.length, 'sesión completada', 'sesiones completadas')}
                    </span>
                    {ultima && <span className="text-gray-600"> · Última: {formatearFechaHora(ultima)}</span>}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <Boton onClick={() => onRegistrar(id)}>✓ Registrar sesión</Boton>
                {sesiones.length > 0 && (
                    <button type="button" className="enlace text-sm" onClick={() => onDeshacer(id)}>Deshacer última</button>
                )}
                <button
                    type="button"
                    className="text-sm font-medium text-red-700 hover:underline"
                    onClick={() => onQuitar(id)}
                    aria-label={`Quitar ${titulo} del plan`}
                >
                    Quitar
                </button>
            </div>
        </li>
    )
}

function MiPlan() {
    const { items, resumen, registrarSesion, deshacerSesion, quitar, vaciar } = usePlan()

    if (items.length === 0) {
        return (
            <main className="contenedor">
                <h2 className="titulo-pagina">Mi plan</h2>
                <div data-testid="plan-vacio" className="alerta-info mb-6">
                    Tu plan está vacío. Revisa los entrenamientos disponibles y agrega los que quieras seguir para registrar tus sesiones.
                </div>
                <Boton to="/entrenamientos">Ver entrenamientos</Boton>
            </main>
        )
    }

    return (
        <main className="contenedor">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold">Mi plan</h2>
                    <p className="text-gray-600">{pluralizar(items.length, 'entrenamiento', 'entrenamientos')} en tu plan</p>
                </div>
                <button type="button" className="enlace text-sm" onClick={vaciar}>Vaciar plan</button>
            </div>

            <div className="mb-8"><ResumenPlan resumen={resumen} /></div>

            <ul className="flex flex-col gap-4">
                {items.map(item => (
                    <ItemPlan
                        key={item.id}
                        item={item}
                        onRegistrar={registrarSesion}
                        onDeshacer={deshacerSesion}
                        onQuitar={quitar}
                    />
                ))}
            </ul>

            <div className="mt-8"><Boton variante="secundario" to="/entrenamientos">Agregar más entrenamientos</Boton></div>
        </main>
    )
}

export default MiPlan
