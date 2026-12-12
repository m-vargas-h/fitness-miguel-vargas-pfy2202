import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ApolloClient, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import { PlanProvider } from '../context/PlanProvider'
import { clienteApollo } from '../graphql/cliente'
import { CLAVE_PLAN } from '../constants/plan'

// Cliente Apollo nuevo en cada render: usa el mismo link que la app (endpoint /graphql y tiempo límite)
// pero con caché vacía, así una prueba no recibe los ejercicios que cargó la anterior
const crearClienteApollo = () => new ApolloClient({ link: clienteApollo.link, cache: new InMemoryCache() })

// Renderiza un componente con los mismos proveedores que App (Apollo, plan de entrenamiento y router).
// "ruta" simula la URL inicial, igual que MemoryRouter con initialEntries.
export function renderizar(ui, { ruta = '/' } = {}) {
    return render(
        <ApolloProvider client={crearClienteApollo()}>
            <PlanProvider>
                <MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>
            </PlanProvider>
        </ApolloProvider>,
    )
}

// Crea un elemento del plan con valores por defecto (los campos indicados los reemplazan)
export const itemPlan = (datos = {}) => ({
    id: 'fuerza-tren-superior',
    titulo: 'Fuerza tren superior',
    categoria: 'Fuerza',
    duracion: 45,
    calorias: 185,
    sesiones: [],
    ...datos,
})

// Guarda un plan en localStorage antes de renderizar (PlanProvider lo lee al iniciar)
export function guardarPlan(items) {
    localStorage.setItem(CLAVE_PLAN, JSON.stringify(items))
}
