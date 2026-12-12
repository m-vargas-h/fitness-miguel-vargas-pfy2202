import { useContext } from 'react'
import { PlanContext } from '../context/PlanContext'

// Acceso al plan de entrenamiento desde cualquier componente dentro de PlanProvider
export function usePlan() {
    const contexto = useContext(PlanContext)
    if (!contexto) throw new Error('usePlan debe usarse dentro de PlanProvider')
    return contexto
}
