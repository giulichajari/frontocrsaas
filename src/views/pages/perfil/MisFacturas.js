import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CSpinner,
  CAlert,
} from '@coreui/react'
import { API_BASE_URL } from '../../../config'
import { redirectToLoginOn401 } from '../../../utils/auth'

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

const formatFecha = (d) => {
  if (!d) return '-'
  const date = new Date(d)
  return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const MisFacturas = () => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    fetch(`${API_BASE_URL}/api/empresa/pagos`, { headers: getAuthHeaders() })
      .then((res) => {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        if (!res.ok) throw new Error(`Error ${res.status}`)
        return res.json()
      })
      .then((data) => { if (!cancelled && data) setList(Array.isArray(data) ? data : []) })
      .catch((err) => { if (!cancelled) setError(err.message || 'Error al cargar.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return (
    <>
      <h4 className="mb-3">Mis facturas</h4>
      {error && <CAlert color="danger" dismissible onClose={() => setError('')}>{error}</CAlert>}
      <CCard>
        <CCardHeader>Ciclos pagados y facturados</CCardHeader>
        <CCardBody>
          {loading ? (
            <div className="d-flex justify-content-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : list.length === 0 ? (
            <p className="text-muted mb-0">Aún no tenés pagos registrados.</p>
          ) : (
            <CTable responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Fecha de pago</CTableHeaderCell>
                  <CTableHeaderCell>Plan</CTableHeaderCell>
                  <CTableHeaderCell>Registro</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {list.map((p) => (
                  <CTableRow key={p.id}>
                    <CTableDataCell>{formatFecha(p.fechaPago)}</CTableDataCell>
                    <CTableDataCell>{p.plan || '-'}</CTableDataCell>
                    <CTableDataCell>{formatFecha(p.creadoEn)}</CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>
    </>
  )
}

export default MisFacturas
