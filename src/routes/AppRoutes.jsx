import { lazy } from 'react'
import { Routes, Route } from 'react-router'
import Layout from '../components/Layout'

const Home = lazy(() => import('../components/pages/Home'))
const Entrenamientos = lazy(() => import('../components/pages/Entrenamientos'))
const DetalleEntrenamiento = lazy(() => import('../components/pages/DetalleEntrenamiento'))
const MiPlan = lazy(() => import('../components/pages/MiPlan'))
const NoEncontrada = lazy(() => import('../components/pages/NoEncontrada'))

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="entrenamientos" element={<Entrenamientos />} />
                <Route path="entrenamientos/:entrenamientoId" element={<DetalleEntrenamiento />} />
                <Route path="mi-plan" element={<MiPlan />} />
                <Route path="*" element={<NoEncontrada />} />
            </Route>
        </Routes>
    )
}

export default AppRoutes
