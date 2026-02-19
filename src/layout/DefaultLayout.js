import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import { API_BASE_URL } from '../config'
import { redirectToLoginOn401 } from '../utils/auth'

const DefaultLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [checkDone, setCheckDone] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setCheckDone(true)
      return
    }
    fetch(`${API_BASE_URL}/api/empresa/requiere-pago`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        return res.ok ? res.json() : { requierePago: false }
      })
      .then((data) => {
        if (data && data.requierePago && location.pathname !== '/perfil') {
          navigate('/perfil', { replace: true })
        }
        setCheckDone(true)
      })
      .catch(() => setCheckDone(true))
  }, [navigate, location.pathname])

  if (!checkDone) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status" />
      </div>
    )
  }

  return (
    <div>
      <AppSidebar />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader />
        <div className="body flex-grow-1">
          <AppContent />
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default DefaultLayout
