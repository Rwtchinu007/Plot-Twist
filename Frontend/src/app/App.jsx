import './App.css'
import { RouterProvider } from 'react-router'
import { routes } from './app.routes'
import { useSelector } from 'react-redux'
import { useAuth } from '../features/auth/hook/useAuth'
import { useSyncWishlist } from '../features/products/hooks/useWishlist'
import { Suspense, useEffect } from 'react'


function App() {


  const { handleGetMe } = useAuth()
  const handleSyncWishlist = useSyncWishlist()

  const userId = useSelector(state => state.auth.user?.id)

  useEffect(() => {
    handleGetMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (userId) handleSyncWishlist().catch(console.error)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ userId ])

  return (
    <>
      {/* Shown while a page outside the shop layout, such as login, is loading */}
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <RouterProvider router={routes} />
      </Suspense>
    </>
  )
}

export default App
