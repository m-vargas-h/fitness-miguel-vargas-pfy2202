import { BrowserRouter as Router } from 'react-router'
import { ApolloProvider } from '@apollo/client/react'
import { PlanProvider } from './context/PlanProvider'
import { clienteApollo } from './graphql/cliente'
import AppRoutes from './routes/AppRoutes'

function App() {
    return (
        <ApolloProvider client={clienteApollo}>
            <PlanProvider>
                <Router basename={import.meta.env.BASE_URL}>
                    <AppRoutes />
                </Router>
            </PlanProvider>
        </ApolloProvider>
    )
}

export default App
