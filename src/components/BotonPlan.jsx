import { Link } from 'react-router'
import { usePlan } from '../hooks/usePlan'
import Boton from './Boton'

// Agrega el entrenamiento al plan; si ya está, ofrece ir a "Mi plan"
function BotonPlan({ entrenamiento, calorias }) {
    const { estaEnPlan, agregar } = usePlan()

    if (estaEnPlan(entrenamiento.id)) {
        return (
            <div data-testid="en-plan" className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-semibold text-marca-800">✓ Este entrenamiento está en tu plan</span>
                <Link to="/mi-plan" className="enlace">Ir a mi plan →</Link>
            </div>
        )
    }

    return (
        <Boton data-testid="agregar-plan" onClick={() => agregar(entrenamiento, calorias)}>
            + Agregar a mi plan
        </Boton>
    )
}

export default BotonPlan
