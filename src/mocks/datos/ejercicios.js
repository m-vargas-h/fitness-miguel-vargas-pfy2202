// Ejercicios de cada entrenamiento que entrega la API GraphQL mock (query ObtenerEjercicios).
// - medida: "repeticiones" o "segundos" (ejercicios por tiempo, como la plancha)
// - descanso: segundos de descanso entre series
// - calorias: calorías quemadas estimadas al completar todas las series del ejercicio
export const ejercicios = [
    // Trote por intervalos
    { id: 'e01', entrenamientoId: 'cardio-trote-intervalos', nombre: 'Trote suave de calentamiento', musculo: 'Piernas', series: 1, repeticiones: 300, medida: 'segundos', descanso: 0, calorias: 45 },
    { id: 'e02', entrenamientoId: 'cardio-trote-intervalos', nombre: 'Trote rápido', musculo: 'Piernas', series: 6, repeticiones: 60, medida: 'segundos', descanso: 90, calorias: 120 },
    { id: 'e03', entrenamientoId: 'cardio-trote-intervalos', nombre: 'Caminata de vuelta a la calma', musculo: 'Piernas', series: 1, repeticiones: 180, medida: 'segundos', descanso: 0, calorias: 20 },

    // Circuito de cuerda
    { id: 'e04', entrenamientoId: 'cardio-cuerda', nombre: 'Salto básico', musculo: 'Pantorrillas', series: 4, repeticiones: 60, medida: 'segundos', descanso: 30, calorias: 70 },
    { id: 'e05', entrenamientoId: 'cardio-cuerda', nombre: 'Salto alternado', musculo: 'Pantorrillas', series: 4, repeticiones: 45, medida: 'segundos', descanso: 30, calorias: 60 },
    { id: 'e06', entrenamientoId: 'cardio-cuerda', nombre: 'Doble salto', musculo: 'Piernas', series: 3, repeticiones: 20, medida: 'repeticiones', descanso: 45, calorias: 50 },

    // Fuerza tren superior
    { id: 'e07', entrenamientoId: 'fuerza-tren-superior', nombre: 'Press de banca con mancuernas', musculo: 'Pecho', series: 4, repeticiones: 10, medida: 'repeticiones', descanso: 90, calorias: 60 },
    { id: 'e08', entrenamientoId: 'fuerza-tren-superior', nombre: 'Remo con mancuerna', musculo: 'Espalda', series: 4, repeticiones: 12, medida: 'repeticiones', descanso: 90, calorias: 55 },
    { id: 'e09', entrenamientoId: 'fuerza-tren-superior', nombre: 'Press militar', musculo: 'Hombros', series: 3, repeticiones: 10, medida: 'repeticiones', descanso: 75, calorias: 40 },
    { id: 'e10', entrenamientoId: 'fuerza-tren-superior', nombre: 'Curl de bíceps', musculo: 'Brazos', series: 3, repeticiones: 12, medida: 'repeticiones', descanso: 60, calorias: 30 },

    // Piernas y glúteos
    { id: 'e11', entrenamientoId: 'fuerza-piernas', nombre: 'Sentadilla con barra', musculo: 'Cuádriceps', series: 5, repeticiones: 8, medida: 'repeticiones', descanso: 120, calorias: 90 },
    { id: 'e12', entrenamientoId: 'fuerza-piernas', nombre: 'Peso muerto rumano', musculo: 'Isquiotibiales', series: 4, repeticiones: 10, medida: 'repeticiones', descanso: 120, calorias: 80 },
    { id: 'e13', entrenamientoId: 'fuerza-piernas', nombre: 'Zancadas con mancuernas', musculo: 'Glúteos', series: 3, repeticiones: 12, medida: 'repeticiones', descanso: 90, calorias: 60 },

    // Fuerza con peso corporal
    { id: 'e14', entrenamientoId: 'fuerza-peso-corporal', nombre: 'Flexiones de brazos', musculo: 'Pecho', series: 3, repeticiones: 12, medida: 'repeticiones', descanso: 60, calorias: 35 },
    { id: 'e15', entrenamientoId: 'fuerza-peso-corporal', nombre: 'Sentadillas', musculo: 'Piernas', series: 3, repeticiones: 15, medida: 'repeticiones', descanso: 60, calorias: 40 },
    { id: 'e16', entrenamientoId: 'fuerza-peso-corporal', nombre: 'Plancha', musculo: 'Abdomen', series: 3, repeticiones: 40, medida: 'segundos', descanso: 45, calorias: 20 },

    // HIIT Tabata
    { id: 'e17', entrenamientoId: 'hiit-tabata', nombre: 'Burpees', musculo: 'Cuerpo completo', series: 8, repeticiones: 20, medida: 'segundos', descanso: 10, calorias: 80 },
    { id: 'e18', entrenamientoId: 'hiit-tabata', nombre: 'Rodillas al pecho', musculo: 'Abdomen', series: 8, repeticiones: 20, medida: 'segundos', descanso: 10, calorias: 70 },
    { id: 'e19', entrenamientoId: 'hiit-tabata', nombre: 'Sentadilla con salto', musculo: 'Piernas', series: 8, repeticiones: 20, medida: 'segundos', descanso: 10, calorias: 75 },

    // HIIT quema grasa
    { id: 'e20', entrenamientoId: 'hiit-quemagrasa', nombre: 'Escaladores', musculo: 'Abdomen', series: 4, repeticiones: 40, medida: 'segundos', descanso: 20, calorias: 70 },
    { id: 'e21', entrenamientoId: 'hiit-quemagrasa', nombre: 'Saltos al cajón', musculo: 'Piernas', series: 4, repeticiones: 12, medida: 'repeticiones', descanso: 30, calorias: 80 },
    { id: 'e22', entrenamientoId: 'hiit-quemagrasa', nombre: 'Burpees', musculo: 'Cuerpo completo', series: 4, repeticiones: 10, medida: 'repeticiones', descanso: 30, calorias: 90 },

    // Yoga para principiantes
    { id: 'e23', entrenamientoId: 'flexibilidad-yoga', nombre: 'Saludo al sol', musculo: 'Cuerpo completo', series: 3, repeticiones: 5, medida: 'repeticiones', descanso: 30, calorias: 40 },
    { id: 'e24', entrenamientoId: 'flexibilidad-yoga', nombre: 'Postura del guerrero', musculo: 'Piernas', series: 2, repeticiones: 45, medida: 'segundos', descanso: 15, calorias: 25 },
    { id: 'e25', entrenamientoId: 'flexibilidad-yoga', nombre: 'Postura del niño', musculo: 'Espalda', series: 2, repeticiones: 60, medida: 'segundos', descanso: 0, calorias: 10 },

    // Estiramiento post entrenamiento: sin ejercicios registrados (permite ver el estado vacío)
]
