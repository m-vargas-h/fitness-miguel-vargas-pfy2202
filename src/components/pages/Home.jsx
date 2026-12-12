import { Link } from 'react-router'
import { RUTAS } from '../../api/entrenamientosApi'
import { useConsulta } from '../../hooks/useConsulta'
import { usePlan } from '../../hooks/usePlan'
import Boton from '../Boton'
import MensajeError from '../MensajeError'
import ResumenPlan from '../ResumenPlan'

function Home() {
    // Misma consulta que la página de entrenamientos: al navegar entre ambas se reutiliza la caché
    const { datos: entrenamientos, cargando, error, recargar } = useConsulta(RUTAS.entrenamientos)
    const { items, resumen } = usePlan()

    // Cantidad de entrenamientos por categoría, en el orden en que aparecen
    const categorias = Object.entries(
        (entrenamientos ?? []).reduce((conteo, { categoria }) => ({ ...conteo, [categoria]: (conteo[categoria] ?? 0) + 1 }), {}),
    )

    return (
        <main className="contenedor">
            <section className="tarjeta mb-8 bg-marca-50 p-8 text-center">
                <h2 className="mb-3 text-3xl font-bold text-marca-900">Entrena con un plan y sigue tu progreso</h2>
                <p className="mx-auto mb-6 max-w-xl text-gray-700">
                    Explora entrenamientos de cardio, fuerza, HIIT y flexibilidad, revisa sus ejercicios y
                    calorías, y registra cada sesión que completes.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                    <Boton to="/entrenamientos">Explorar entrenamientos</Boton>
                    <Boton variante="secundario" to="/mi-plan">Ver mi plan</Boton>
                </div>
            </section>

            {items.length > 0 && (
                <section className="mb-8">
                    <h3 className="mb-3 text-lg font-semibold">Tu progreso</h3>
                    <ResumenPlan resumen={resumen} />
                </section>
            )}

            <section>
                <h3 className="mb-3 text-lg font-semibold">Categorías</h3>

                {cargando && (
                    <div role="status" aria-label="Cargando categorías" className="flex animate-pulse flex-wrap gap-2">
                        {Array.from({ length: 4 }, (_, i) => (
                            <span key={i} className="h-9 w-32 rounded-full bg-gray-200" />
                        ))}
                    </div>
                )}

                {error && !entrenamientos && <MensajeError error={error} onReintentar={recargar} />}

                {entrenamientos && (
                    <ul className="flex flex-wrap gap-2">
                        {categorias.map(([categoria, cantidad]) => (
                            <li key={categoria}>
                                <Link
                                    to={`/entrenamientos?categoria=${encodeURIComponent(categoria)}`}
                                    className="block rounded-full border border-marca-300 bg-white px-4 py-2 text-sm font-medium text-marca-800 hover:bg-marca-50"
                                >
                                    {categoria} ({cantidad})
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    )
}

export default Home
