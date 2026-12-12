import { OBTENER_EJERCICIOS } from '../graphql/consultas'
import { useConsultaGraphql } from '../hooks/useConsultaGraphql'
import { formatearSeries, pluralizar, sumar } from '../utils/formato'
import { esEjercicio, esListaDe } from '../utils/validaciones'
import BarraConsulta from './BarraConsulta'
import BotonPlan from './BotonPlan'
import Cargando from './Cargando'
import MensajeError from './MensajeError'

const validarEjercicios = esListaDe(esEjercicio)

// Ejercicios de un entrenamiento obtenidos desde la API GraphQL: series, repeticiones, descanso y calorías
function EjerciciosEntrenamiento({ entrenamiento }) {
    const consulta = useConsultaGraphql(OBTENER_EJERCICIOS, {
        variables: { entrenamientoId: entrenamiento.id },
        campo: 'ejercicios',
        validar: validarEjercicios,
    })
    const { datos: ejercicios, cargando, error, recargar } = consulta

    if (cargando) return <Cargando mensaje="Cargando ejercicios..." />
    if (error) return <MensajeError error={error} onReintentar={recargar} />

    if (ejercicios.length === 0) {
        return (
            <div className="alerta-info">
                Este entrenamiento aún no tiene ejercicios registrados.
            </div>
        )
    }

    const caloriasTotales = sumar(ejercicios, 'calorias')

    return (
        <>
            <BarraConsulta consulta={consulta} texto={pluralizar(ejercicios.length, 'ejercicio', 'ejercicios')} />

            <div className="tarjeta overflow-hidden">
                <table data-testid="tabla-ejercicios" className="w-full text-left text-sm">
                    <thead className="bg-marca-50 text-marca-900">
                        <tr>
                            <th scope="col" className="px-4 py-3">Ejercicio</th>
                            <th scope="col" className="px-4 py-3">Series</th>
                            <th scope="col" className="hidden px-4 py-3 sm:table-cell">Descanso</th>
                            <th scope="col" className="px-4 py-3 text-right">Calorías</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ejercicios.map(ejercicio => (
                            <tr key={ejercicio.id} className="border-t border-gray-200">
                                <td className="px-4 py-3">
                                    <p className="font-medium">{ejercicio.nombre}</p>
                                    <p className="text-xs text-gray-500">{ejercicio.musculo}</p>
                                </td>
                                <td className="px-4 py-3">{formatearSeries(ejercicio)}</td>
                                <td className="hidden px-4 py-3 sm:table-cell">{ejercicio.descanso > 0 ? `${ejercicio.descanso} s` : 'Sin descanso'}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-right">{ejercicio.calorias} kcal</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t-2 border-gray-300 font-semibold">
                        <tr>
                            <th scope="row" colSpan={2} className="px-4 py-3">Total de calorías quemadas</th>
                            <td className="hidden sm:table-cell" />
                            <td data-testid="total-calorias" className="whitespace-nowrap px-4 py-3 text-right text-marca-800">{caloriasTotales} kcal</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div className="mt-6">
                <BotonPlan entrenamiento={entrenamiento} calorias={caloriasTotales} />
            </div>
        </>
    )
}

export default EjerciciosEntrenamiento
