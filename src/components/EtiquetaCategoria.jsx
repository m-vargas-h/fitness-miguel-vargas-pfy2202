import { COLOR_POR_DEFECTO, COLORES_CATEGORIA } from '../constants/plan'

// Etiqueta de color con la categoría de un entrenamiento (Cardio, Fuerza, etc.)
function EtiquetaCategoria({ categoria }) {
    const colores = COLORES_CATEGORIA[categoria] ?? COLOR_POR_DEFECTO

    return (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colores}`}>
            {categoria}
        </span>
    )
}

export default EtiquetaCategoria
