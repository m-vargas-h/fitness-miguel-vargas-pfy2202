import { Link, useParams } from 'react-router'
import { RUTAS } from '../../api/entrenamientosApi'
import { useConsulta } from '../../hooks/useConsulta'
import { formatearDuracion } from '../../utils/formato'
import AvisoRespaldo from '../AvisoRespaldo'
import Boton from '../Boton'
import Cargando from '../Cargando'
import EjerciciosEntrenamiento from '../EjerciciosEntrenamiento'
import EtiquetaCategoria from '../EtiquetaCategoria'
import IndicadorActualizando from '../IndicadorActualizando'
import ListaEtiquetas from '../ListaEtiquetas'
import MensajeError from '../MensajeError'

// Detalle de un entrenamiento: sus datos generales llegan por REST y sus ejercicios por GraphQL
function DetalleEntrenamiento() {
    const { entrenamientoId } = useParams()
    const { datos: entrenamiento, cargando, actualizando, error, desdeRespaldo, fechaRespaldo, recargar } =
        useConsulta(RUTAS.entrenamiento(entrenamientoId))

    const volver = <Boton variante="secundario" to="/entrenamientos">Volver a entrenamientos</Boton>

    if (cargando) {
        return <main className="contenedor"><Cargando mensaje="Cargando entrenamiento..." /></main>
    }

    if (error && !entrenamiento) {
        return (
            <main className="contenedor">
                <MensajeError error={error} onReintentar={recargar}>{volver}</MensajeError>
            </main>
        )
    }

    const { titulo, categoria, duracion, nivel, descripcion, equipamiento } = entrenamiento

    return (
        <main className="contenedor">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <nav aria-label="Ruta de navegación" className="text-sm text-gray-600">
                    <Link to="/entrenamientos" className="enlace">Entrenamientos</Link>
                    {' / '}
                    <span>{titulo}</span>
                </nav>
                {actualizando && <IndicadorActualizando />}
            </div>

            {desdeRespaldo && <AvisoRespaldo error={error} fecha={fechaRespaldo} onReintentar={recargar} />}

            <section data-testid="detalle-entrenamiento" className="tarjeta mb-8 overflow-hidden">
                <div className="bg-marca-700 px-5 py-4 text-white">
                    <h2 className="text-2xl font-bold">{titulo}</h2>
                    <p className="text-marca-100">{formatearDuracion(duracion)} · Nivel {nivel.toLowerCase()}</p>
                </div>
                <div className="p-5">
                    <div className="mb-3"><EtiquetaCategoria categoria={categoria} /></div>
                    <p className="mb-4 text-gray-700">{descripcion}</p>
                    <h3 className="mb-2 text-sm font-semibold">Equipamiento</h3>
                    {equipamiento.length > 0
                        ? <ListaEtiquetas elementos={equipamiento} />
                        : <p className="text-sm text-gray-600">No requiere equipamiento.</p>}
                </div>
            </section>

            <section aria-labelledby="titulo-ejercicios">
                <h3 id="titulo-ejercicios" className="mb-4 text-xl font-semibold">Ejercicios</h3>
                <EjerciciosEntrenamiento entrenamiento={entrenamiento} />
            </section>

            <div className="mt-8">{volver}</div>
        </main>
    )
}

export default DetalleEntrenamiento
