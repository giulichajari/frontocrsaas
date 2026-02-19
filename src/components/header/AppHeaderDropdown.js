import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  CAvatar,
  CDropdown,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import { cilLockLocked, cilUser, cilFile } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { API_BASE_URL } from '../../config'

const logoUrl = (path) => {
  if (!path) return undefined
  if (path.startsWith('http')) return path
  const base = API_BASE_URL.replace(/\/$/, '')
  return path.startsWith('/') ? base + path : base + '/' + path
}

const AppHeaderDropdown = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [logo, setLogo] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    fetch(`${API_BASE_URL}/api/empresa`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.logo != null && setLogo(data.logo))
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    dispatch({ type: 'auth/logout' })
    navigate('/login', { replace: true })
  }

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        <CAvatar
          src={logoUrl(logo) || undefined}
          size="md"
          style={!logo ? { backgroundColor: '#fff', border: '1px solid #dee2e6' } : undefined}
        />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">
        <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">Cuenta</CDropdownHeader>
        <CDropdownItem
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/perfil') }}
        >
          <CIcon icon={cilUser} className="me-2" />
          Perfil
        </CDropdownItem>
        <CDropdownItem
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/mis-facturas') }}
        >
          <CIcon icon={cilFile} className="me-2" />
          Mis facturas
        </CDropdownItem>
        <CDropdownItem href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
          <CIcon icon={cilLockLocked} className="me-2" />
          Cerrar sesión
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
