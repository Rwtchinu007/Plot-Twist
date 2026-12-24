import { Suspense } from 'react'
import Nav from '../features/Shared/Components/Nav'
import Footer from '../features/Shared/Components/Footer'
import { Outlet, ScrollRestoration } from 'react-router'

const AppLayout = () => {
    return (
        <>
            <Nav />
            <Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
                <Outlet />
            </Suspense>
            <Footer />
            {/* New pages open at the top; going back returns to where you were */}
            <ScrollRestoration />
        </>

    )
}

export default AppLayout