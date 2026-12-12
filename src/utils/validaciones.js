// Validaciones del formato de las respuestas de la API.
// Evitan que la interfaz falle si el backend envía datos incompletos o con otra estructura.
const esTexto = (valor) => typeof valor === 'string' && valor.trim() !== ''
const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor >= 0

export const esListaDe = (validar) => (lista) => Array.isArray(lista) && lista.every(validar)

// Entrenamiento de la API REST
export const esEntrenamiento = (entrenamiento) =>
    Boolean(entrenamiento)
    && esTexto(entrenamiento.id)
    && esTexto(entrenamiento.titulo)
    && esTexto(entrenamiento.categoria)
    && esEnteroPositivo(entrenamiento.duracion)
    && esListaDe(esTexto)(entrenamiento.equipamiento)

// Ejercicio de la API GraphQL
export const esEjercicio = (ejercicio) =>
    Boolean(ejercicio)
    && esTexto(ejercicio.id)
    && esTexto(ejercicio.nombre)
    && esEnteroPositivo(ejercicio.series)
    && esEnteroPositivo(ejercicio.repeticiones)
    && ['repeticiones', 'segundos'].includes(ejercicio.medida)
    && esEnteroPositivo(ejercicio.calorias)

// Entrenamiento guardado en el plan del usuario (localStorage)
export const esItemPlan = (item) =>
    Boolean(item)
    && esTexto(item.id)
    && esTexto(item.titulo)
    && esEnteroPositivo(item.duracion)
    && esEnteroPositivo(item.calorias)
    && esListaDe(esTexto)(item.sesiones)
