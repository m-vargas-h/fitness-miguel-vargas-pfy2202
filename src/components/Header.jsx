import { Link } from 'react-router'
import MenuPrincipal from './MenuPrincipal'

function Header() {
    return (
        <header className="bg-marca-700 shadow-md">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
                    <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
                        <path d="M4 17h6l3-7 5 13 3-6h7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Pulso Fit
                </Link>
                <MenuPrincipal />
            </div>
        </header>
    )
}

export default Header
