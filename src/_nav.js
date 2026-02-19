import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilSpeedometer,
  cilPeople,
  cilList,
  cilSpreadsheet,
  cilMagnifyingGlass,
  cilCloudDownload,
} from '@coreui/icons'
import { CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  {
    component: CNavTitle,
    name: 'MIS DATOS',
  },
  {
    component: CNavItem,
    name: 'Proveedores',
    to: '/mis-datos/proveedores',
    icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Historial',
    to: '/mis-datos/historial',
    icon: <CIcon icon={cilList} customClassName="nav-icon" />,
  },
  {
    component: CNavTitle,
    name: 'PROCESOS',
  },
  {
    component: CNavItem,
    name: 'Lista de precios',
    to: '/procesos/nueva-lista-precios',
    icon: <CIcon icon={cilSpreadsheet} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Búsqueda',
    to: '/procesos/busqueda',
    icon: <CIcon icon={cilMagnifyingGlass} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Exportar',
    to: '/procesos/exportar',
    icon: <CIcon icon={cilCloudDownload} customClassName="nav-icon" />,
  },
]

export default _nav
