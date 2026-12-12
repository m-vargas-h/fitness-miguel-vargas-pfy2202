import { NavLink } from 'react-router'
import { usePlan } from '../hooks/usePlan'

const enlaces = [
    { ruta: '/', texto: 'Inicio', end: true },
    { ruta: '/entrenamientos', texto: 'Entrenamientos' },
    { ruta: '/mi-plan', texto: 'Mi plan', contador: true },
]

function MenuPrincipal() {
    const { items } = usePlan()

    const clasesEnlace = ({ isActive }) =>
        'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-white transition-colors ' +
        (isActive ? 'bg-marca-900' : 'hover:bg-marca-800')

    return (
        <nav aria-label="Menú principal">
            <ul className="flex flex-wrap gap-2">
                {enlaces.map(enlace => (
                    <li key={enlace.ruta}>
                        <NavLink to={enlace.ruta} end={enlace.end} className={clasesEnlace}>
                            {enlace.texto}
                            {enlace.contador && items.length > 0 && (
                                <span
                                    data-testid="contador-plan"
                                    aria-label={`${items.length} entrenamientos en tu plan`}
                                    className="rounded-full bg-white px-2 text-xs font-bold text-marca-800"
                                >
                                    {items.length}
                                </span>
                            )}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

export default MenuPrincipal
