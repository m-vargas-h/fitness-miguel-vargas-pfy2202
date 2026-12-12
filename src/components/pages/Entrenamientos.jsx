import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { RUTAS } from '../../api/entrenamientosApi'
import { useConsulta } from '../../hooks/useConsulta'
import BarraConsulta from '../BarraConsulta'
import Boton from '../Boton'
import EsqueletoTarjetas from '../EsqueletoTarjetas'
import FiltroOpciones from '../FiltroOpciones'
import MensajeError from '../MensajeError'
import TarjetaEntrenamiento from '../TarjetaEntrenamiento'

const TODAS = 'Todas'

const ORDENES = {
    recomendado: { texto: 'Recomendado', comparar: () => 0 },
    menorDuracion: { texto: 'Menor duración', comparar: (a, b) => a.duracion - b.duracion },
    mayorDuracion: { texto: 'Mayor duración', comparar: (a, b) => b.duracion - a.duracion },
}

// Quita tildes y mayúsculas para que "gluteos" encuentre "Glúteos"
const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function Entrenamientos() {
    const consulta = useConsulta(RUTAS.entrenamientos)
    const { datos: entrenamientos, cargando, error, recargar } = consulta

    // La categoría se guarda en la URL (?categoria=Cardio) para poder enlazarla desde el inicio
    const [parametros, setParametros] = useSearchParams()
    const categoria = parametros.get('categoria') ?? TODAS
    const [busqueda, setBusqueda] = useState('')
    const [orden, setOrden] = useState('recomendado')

    // Las categorías se obtienen de los datos recibidos, sin repetir
    const categorias = entrenamientos ? [TODAS, ...new Set(entrenamientos.map(e => e.categoria))] : []

    const cambiarCategoria = (nueva) => {
        setParametros(nueva === TODAS ? {} : { categoria: nueva })
    }

    const termino = normalizar(busqueda.trim())
    const filtrados = (entrenamientos ?? [])
        .filter(entrenamiento =>
            (categoria === TODAS || entrenamiento.categoria === categoria)
            && (termino === '' || normalizar(`${entrenamiento.titulo} ${entrenamiento.descripcion}`).includes(termino)),
        )
        .sort(ORDENES[orden].comparar)

    const limpiarFiltros = () => {
        cambiarCategoria(TODAS)
        setBusqueda('')
    }

    return (
        <main className="contenedor">
            <h2 className="titulo-pagina">Entrenamientos</h2>

            {cargando && <EsqueletoTarjetas cantidad={6} mensaje="Cargando entrenamientos..." />}

            {error && !entrenamientos && (
                <MensajeError error={error} onReintentar={recargar}>
                    <Boton variante="secundario" to="/">Volver al inicio</Boton>
                </MensajeError>
            )}

            {entrenamientos && (
                <>
                    <div className="mb-6 flex flex-col gap-4">
                        <FiltroOpciones
                            etiqueta="Filtrar por categoría"
                            opciones={categorias}
                            seleccionada={categoria}
                            onSeleccionar={cambiarCategoria}
                        />
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <label className="w-full sm:w-80">
                                <span className="sr-only">Buscar entrenamiento</span>
                                <input
                                    type="search"
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                    placeholder="Buscar entrenamiento..."
                                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-marca-600 focus:outline-none focus:ring-2 focus:ring-marca-300"
                                />
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <span>Ordenar:</span>
                                <select
                                    value={orden}
                                    onChange={(e) => setOrden(e.target.value)}
                                    className="rounded-md border border-gray-300 bg-white px-3 py-2 focus:border-marca-600 focus:outline-none focus:ring-2 focus:ring-marca-300"
                                >
                                    {Object.entries(ORDENES).map(([valor, { texto }]) => (
                                        <option key={valor} value={valor}>{texto}</option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>

                    <BarraConsulta
                        consulta={consulta}
                        texto={filtrados.length === 1 ? '1 entrenamiento encontrado' : `${filtrados.length} entrenamientos encontrados`}
                    />

                    {filtrados.length === 0 ? (
                        <div className="alerta-info flex flex-wrap items-center justify-between gap-3">
                            <p>No hay entrenamientos que coincidan con los filtros seleccionados.</p>
                            <button type="button" className="enlace text-sm" onClick={limpiarFiltros}>
                                Limpiar filtros
                            </button>
                        </div>
                    ) : (
                        <div className="grilla">
                            {filtrados.map(entrenamiento => (
                                <TarjetaEntrenamiento key={entrenamiento.id} entrenamiento={entrenamiento} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </main>
    )
}

export default Entrenamientos
