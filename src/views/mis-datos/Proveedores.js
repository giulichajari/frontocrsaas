import React, { useState, useEffect, useCallback } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPencil, cilPlus, cilTrash } from '@coreui/icons'
import { API_BASE_URL } from '../../config'
import { redirectToLoginOn401 } from '../../utils/auth'

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

const Proveedores = () => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({
    cuit: '',
    razonSocial: '',
    telefono: '',
    direccion: '',
  })

  const loadList = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/Proveedor`, {
        headers: getAuthHeaders(),
      })
      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        const data = await res.json().catch(() => ({}))
        setError(data.message || data.title || `Error ${res.status}`)
        setList([])
        return
      }
      const data = await res.json()
      setList(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Error de conexión.')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadList()
  }, [loadList])

  const openNew = () => {
    setEditingId(null)
    setForm({ cuit: '', razonSocial: '', telefono: '', direccion: '' })
    setFormError('')
    setModalVisible(true)
  }

  const openEdit = (row) => {
    setEditingId(row.id)
    setForm({
      cuit: row.cuit ?? row.Cuit ?? '',
      razonSocial: row.razonSocial ?? row.RazonSocial ?? '',
      telefono: row.telefono ?? row.Telefono ?? '',
      direccion: row.direccion ?? row.Direccion ?? '',
    })
    setFormError('')
    setModalVisible(true)
  }

  const closeModal = () => {
    setModalVisible(false)
    setEditingId(null)
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.cuit?.trim() || !form.razonSocial?.trim()) {
      setFormError('CUIT y Razón social son obligatorios.')
      return
    }
    setSaving(true)
    try {
      const body = {
        cuit: form.cuit.trim(),
        razonSocial: form.razonSocial.trim(),
        telefono: form.telefono?.trim() || null,
        direccion: form.direccion?.trim() || null,
      }
      const url = editingId
        ? `${API_BASE_URL}/api/Proveedor/${editingId}`
        : `${API_BASE_URL}/api/Proveedor`
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        setFormError(data.message || data.detail || data.title || `Error ${res.status}`)
        setSaving(false)
        return
      }
      closeModal()
      loadList()
    } catch (err) {
      setFormError(err.message || 'Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este proveedor?')) return
    try {
      const res = await fetch(`${API_BASE_URL}/api/Proveedor/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
      if (res.status === 401) {
        redirectToLoginOn401()
        return
      }
      if (res.status === 204 || res.ok) {
        loadList()
      } else {
        const data = await res.json().catch(() => ({}))
        setError(data.message || data.title || 'Error al eliminar.')
      }
    } catch (err) {
      setError(err.message || 'Error al eliminar.')
    }
  }

  const cell = (row, key) => row[key] ?? row[key.charAt(0).toUpperCase() + key.slice(1)] ?? '—'

  return (
    <>
      <CCard>
        <CCardHeader className="d-flex justify-content-between align-items-center">
          <strong>Proveedores</strong>
          <CButton color="primary" size="sm" onClick={openNew}>
            <CIcon icon={cilPlus} className="me-1" />
            Agregar nuevo
          </CButton>
        </CCardHeader>
        <CCardBody>
          {error && (
            <CAlert color="danger" dismissible onClose={() => setError('')}>
              {error}
            </CAlert>
          )}
          {loading ? (
            <div className="text-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : (
            <CTable responsive hover>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>CUIT</CTableHeaderCell>
                  <CTableHeaderCell>Razón social</CTableHeaderCell>
                  <CTableHeaderCell>Teléfono</CTableHeaderCell>
                  <CTableHeaderCell>Dirección</CTableHeaderCell>
                  <CTableHeaderCell className="text-end" style={{ width: 120 }}>Acciones</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {list.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell colSpan={5} className="text-center text-body-secondary py-4">
                      No hay proveedores. Agregá uno con «Agregar nuevo».
                    </CTableDataCell>
                  </CTableRow>
                ) : (
                  list.map((row) => (
                    <CTableRow key={row.id ?? row.Id}>
                      <CTableDataCell>{cell(row, 'cuit')}</CTableDataCell>
                      <CTableDataCell>{cell(row, 'razonSocial')}</CTableDataCell>
                      <CTableDataCell>{cell(row, 'telefono')}</CTableDataCell>
                      <CTableDataCell>{cell(row, 'direccion')}</CTableDataCell>
                      <CTableDataCell className="text-end">
                        <CButton color="secondary" size="sm" variant="ghost" className="me-1" onClick={() => openEdit(row)}>
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton color="danger" size="sm" variant="ghost" onClick={() => handleDelete(row.id ?? row.Id)}>
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </CTableDataCell>
                    </CTableRow>
                  ))
                )}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>

      <CModal alignment="center" visible={modalVisible} onClose={closeModal}>
        <CModalHeader>
          <CModalTitle>{editingId ? 'Editar proveedor' : 'Nuevo proveedor'}</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit}>
          <CModalBody>
            {formError && (
              <CAlert color="danger" className="small py-2">{formError}</CAlert>
            )}
            <CRow className="g-2">
              <CCol md={6}>
                <CFormLabel>CUIT *</CFormLabel>
                <CFormInput
                  value={form.cuit}
                  onChange={(e) => setForm((f) => ({ ...f, cuit: e.target.value }))}
                  placeholder="20-12345678-9"
                  maxLength={20}
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>Razón social *</CFormLabel>
                <CFormInput
                  value={form.razonSocial}
                  onChange={(e) => setForm((f) => ({ ...f, razonSocial: e.target.value }))}
                  placeholder="Nombre o razón social"
                  maxLength={255}
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>Teléfono</CFormLabel>
                <CFormInput
                  value={form.telefono}
                  onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))}
                  placeholder="Opcional"
                  maxLength={50}
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>Dirección</CFormLabel>
                <CFormInput
                  value={form.direccion}
                  onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))}
                  placeholder="Opcional"
                  maxLength={500}
                />
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" type="button" onClick={closeModal} disabled={saving}>
              Cancelar
            </CButton>
            <CButton color="primary" type="submit" disabled={saving}>
              {saving ? <CSpinner size="sm" /> : (editingId ? 'Guardar' : 'Crear')}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default Proveedores
