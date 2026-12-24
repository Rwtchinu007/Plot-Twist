import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router'

// Signed-in users only. Pass role="seller" for seller pages; every other page is open to buyers and sellers
const Protected = ({ children, role }) => {

    const user = useSelector(state => state.auth.user)
    const loading = useSelector(state => state.auth.loading)
    const signedOut = useSelector(state => state.auth.signedOut)

    if (loading) {
        return <main className="min-h-screen" aria-busy="true" />
    }

    if (!user) {
        return <Navigate to={signedOut ? "/" : "/login"} replace />
    }

    if (role && user.role !== role) {
        return <Navigate to="/" />
    }

    return children

}

export default Protected