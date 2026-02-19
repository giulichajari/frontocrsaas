import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

/**
 * Protege rutas que requieren autenticación.
 * Comprueba el token en localStorage o en Redux (state.auth?.token).
 * Si no hay token, redirige a /login guardando la ruta intentada en state.
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation()
  const tokenRedux = useSelector((state) => state.auth?.token)
  const token = tokenRedux ?? localStorage.getItem('token')

  if (!token || token === '') {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
