import { gql } from '@apollo/client'

// Ejercicios de un entrenamiento: series, repeticiones (o segundos), descanso y calorías quemadas
export const OBTENER_EJERCICIOS = gql`
    query ObtenerEjercicios($entrenamientoId: ID!) {
        ejercicios(entrenamientoId: $entrenamientoId) {
            id
            nombre
            musculo
            series
            repeticiones
            medida
            descanso
            calorias
        }
    }
`
