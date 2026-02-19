import React, { useState, useEffect } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CRow,
  CSpinner,
  CAlert,
  CAvatar,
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

const getAuthHeadersMultipart = () => {
  const token = localStorage.getItem('token')
  return {
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

const logoUrl = (path) => {
  if (!path) return undefined
  if (path.startsWith('http')) return path
  const base = API_BASE_URL.replace(/\/$/, '')
  return path.startsWith('/') ? base + path : base + '/' + path
}

const PLANES = [
  { value: '', label: 'Seleccionar plan' },
  { value: 'basico', label: 'Básico' },
  { value: 'profesional', label: 'Profesional' },
  { value: 'empresa', label: 'Empresa' },
]

const CONDICION_IVA = [
  { value: '', label: 'Seleccionar condición' },
  { value: 'IVA Responsable Inscripto', label: 'IVA Responsable Inscripto' },
  { value: 'IVA Responsable no Inscripto', label: 'IVA Responsable no Inscripto' },
  { value: 'IVA no Responsable', label: 'IVA no Responsable' },
  { value: 'Consumidor Final', label: 'Consumidor Final' },
  { value: 'Monotributista', label: 'Monotributista' },
  { value: 'Exento', label: 'Exento' },
]

const Perfil = () => {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [form, setForm] = useState({
    nombre: '',
    razonSocial: '',
    cuit: '',
    email: '',
    logo: '',
    plan: '',
    direccionFiscal: '',
    condicionIva: '',
  })

  const loadEmpresa = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/empresa`, { headers: getAuthHeaders() })
      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        const data = await res.json().catch(() => ({}))
        setError(data.message || data.title || `Error ${res.status}`)
        setLoading(false)
        return
      }
      const data = await res.json()
      setForm({
        nombre: data.nombre ?? '',
        razonSocial: data.razonSocial ?? '',
        cuit: data.cuit ?? '',
        email: data.email ?? '',
        logo: data.logo ?? '',
        plan: data.plan ?? '',
        direccionFiscal: data.direccionFiscal ?? '',
        condicionIva: data.condicionIva ?? '',
      })
    } catch (err) {
      setError(err.message || 'Error al cargar los datos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmpresa()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleLogoFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${API_BASE_URL}/api/empresa/logo`, {
        method: 'POST',
        headers: getAuthHeadersMultipart(),
        body: fd,
      })
      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        const data = await res.json().catch(() => ({}))
        setError(data.message || data.title || 'Error al subir la imagen.')
        setUploadingLogo(false)
        return
      }
      const data = await res.json()
      setForm((prev) => ({ ...prev, logo: data.url ?? '' }))
    } catch (err) {
      setError(err.message || 'Error al subir la imagen.')
    } finally {
      setUploadingLogo(false)
    }
    e.target.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/empresa`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          nombre: form.nombre || null,
          razonSocial: form.razonSocial || null,
          cuit: form.cuit || null,
          email: form.email || null,
          logo: form.logo || null,
          plan: form.plan || null,
          direccionFiscal: form.direccionFiscal || null,
          condicionIva: form.condicionIva || null,
        }),
      })
      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        const data = await res.json().catch(() => ({}))
        setError(data.message || data.title || `Error ${res.status}`)
        setSaving(false)
        return
      }
      setSuccess('Datos guardados correctamente.')
    } catch (err) {
      setError(err.message || 'Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <CSpinner color="primary" />
      </div>
    )
  }

  return (
    <>
      <CRow>
        <CCol xs={12}>
          <h4 className="mb-3">Perfil de la empresa</h4>
          {error && <CAlert color="danger" dismissible onClose={() => setError('')}>{error}</CAlert>}
          {success && <CAlert color="success" dismissible onClose={() => setSuccess('')}>{success}</CAlert>}
        </CCol>
      </CRow>
      <CRow>
        <CCol md={8}>
          <CCard>
            <CCardHeader>Datos de la empresa</CCardHeader>
            <CCardBody>
              <CForm onSubmit={handleSubmit}>
                <CRow className="mb-3">
                  <CCol md={4} className="d-flex flex-column align-items-center">
                    <CFormLabel>Foto / Logo</CFormLabel>
                    <CAvatar
                      src={logoUrl(form.logo) || undefined}
                      size="xl"
                      className="mb-2"
                      style={!form.logo ? { backgroundColor: '#e9ecef', color: '#6c757d' } : undefined}
                    >
                      {!form.logo && 'Sin imagen'}
                    </CAvatar>
                    <CFormInput
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleLogoFile}
                      disabled={uploadingLogo}
                    />
                    {uploadingLogo && <small className="text-muted mt-1">Subiendo…</small>}
                  </CCol>
                </CRow>
                <CRow className="mb-3">
                  <CCol md={6}>
                    <CFormLabel>Nombre</CFormLabel>
                    <CFormInput
                      type="text"
                      name="nombre"
                      value={form.nombre}
                      onChange={handleChange}
                      placeholder="Nombre de la empresa"
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel>Razón social</CFormLabel>
                    <CFormInput
                      type="text"
                      name="razonSocial"
                      value={form.razonSocial}
                      onChange={handleChange}
                      placeholder="Razón social / nombre fiscal"
                    />
                  </CCol>
                </CRow>
                <CRow className="mb-3">
                  <CCol md={6}>
                    <CFormLabel>CUIT</CFormLabel>
                    <CFormInput
                      type="text"
                      name="cuit"
                      value={form.cuit}
                      onChange={handleChange}
                      placeholder="20-12345678-9"
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel>Email</CFormLabel>
                    <CFormInput
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="email@empresa.com"
                    />
                  </CCol>
                </CRow>
                <CRow className="mb-3">
                  <CCol md={6}>
                    <CFormLabel>Plan contratado</CFormLabel>
                    <CFormSelect name="plan" value={form.plan} onChange={handleChange}>
                      {PLANES.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </CFormSelect>
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel>Condición frente al IVA</CFormLabel>
                    <CFormSelect name="condicionIva" value={form.condicionIva} onChange={handleChange}>
                      {CONDICION_IVA.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </CFormSelect>
                  </CCol>
                </CRow>
                <CRow className="mb-3">
                  <CCol>
                    <CFormLabel>Dirección fiscal (facturación)</CFormLabel>
                    <CFormInput
                      type="text"
                      name="direccionFiscal"
                      value={form.direccionFiscal}
                      onChange={handleChange}
                      placeholder="Calle, número, CP, localidad"
                    />
                  </CCol>
                </CRow>
                <CButton type="submit" color="primary" disabled={saving}>
                  {saving ? <CSpinner size="sm" className="me-2" /> : null}
                  Guardar
                </CButton>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </>
  )
}

export default Perfil
