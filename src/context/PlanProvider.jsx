import { useCallback, useEffect, useMemo, useState } from 'react'
import { CLAVE_PLAN } from '../constants/plan'
import { calcularResumen } from '../utils/plan'
import { esItemPlan } from '../utils/validaciones'
import { PlanContext } from './PlanContext'

// Recupera el plan guardado; los elementos con otro formato se descartan
function leerPlan() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_PLAN))
        return Array.isArray(guardado) ? guardado.filter(esItemPlan) : []
    } catch {
        return []
    }
}

// Aplica un cambio solo al elemento con el id indicado
const actualizarItem = (items, id, cambio) => items.map(item => (item.id === id ? cambio(item) : item))

export function PlanProvider({ children }) {
    const [items, setItems] = useState(leerPlan)

    // Cada cambio del plan se guarda para mantenerlo al recargar la página
    useEffect(() => {
        try {
            localStorage.setItem(CLAVE_PLAN, JSON.stringify(items))
        } catch {
            // Sin acceso a localStorage: el plan solo dura mientras la página está abierta
        }
    }, [items])

    // Agrega un entrenamiento al plan (si ya estaba, no se duplica)
    const agregar = useCallback((entrenamiento, calorias) => {
        setItems(anteriores => {
            if (anteriores.some(item => item.id === entrenamiento.id)) return anteriores
            const { id, titulo, categoria, duracion } = entrenamiento
            return [...anteriores, { id, titulo, categoria, duracion, calorias, sesiones: [] }]
        })
    }, [])

    const quitar = useCallback((id) => {
        setItems(anteriores => anteriores.filter(item => item.id !== id))
    }, [])

    // Registra una sesión completada con la fecha y hora actual
    const registrarSesion = useCallback((id) => {
        setItems(anteriores => actualizarItem(anteriores, id, item => ({ ...item, sesiones: [...item.sesiones, new Date().toISOString()] })))
    }, [])

    // Quita la última sesión registrada (por si se marcó por error)
    const deshacerSesion = useCallback((id) => {
        setItems(anteriores => actualizarItem(anteriores, id, item => ({ ...item, sesiones: item.sesiones.slice(0, -1) })))
    }, [])

    const vaciar = useCallback(() => setItems([]), [])

    const valor = useMemo(() => ({
        items,
        resumen: calcularResumen(items),
        estaEnPlan: (id) => items.some(item => item.id === id),
        agregar,
        quitar,
        registrarSesion,
        deshacerSesion,
        vaciar,
    }), [items, agregar, quitar, registrarSesion, deshacerSesion, vaciar])

    return <PlanContext.Provider value={valor}>{children}</PlanContext.Provider>
}
