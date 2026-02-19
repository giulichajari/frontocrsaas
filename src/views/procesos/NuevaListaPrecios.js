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
  CFormSelect,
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
import { cilCloudUpload } from '@coreui/icons'
import { API_BASE_URL } from '../../config'
import { redirectToLoginOn401 } from '../../utils/auth'

const MESES = [
  { value: '', label: 'Seleccionar mes' },
  { value: '1', label: 'Enero' },
  { value: '2', label: 'Febrero' },
  { value: '3', label: 'Marzo' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Mayo' },
  { value: '6', label: 'Junio' },
  { value: '7', label: 'Julio' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
]

const COLUMNAS = [
  { value: '', label: 'Seleccionar columna' },
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => ({ value: l, label: `Columna ${l}` })),
]

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

const NuevaListaPrecios = () => {
  const [proveedores, setProveedores] = useState([])
  const [loadingProveedores, setLoadingProveedores] = useState(true)
  const [error, setError] = useState('')
  const [periodoMes, setPeriodoMes] = useState('')
  const [periodoAnio, setPeriodoAnio] = useState(new Date().getFullYear().toString())
  const [modalVisible, setModalVisible] = useState(false)
  const [proveedorSeleccionado, setProveedorSeleccionado] = useState(null)
  const [archivo, setArchivo] = useState(null)
  const [colCodigoBarra, setColCodigoBarra] = useState('')
  const [colNombreArticulo, setColNombreArticulo] = useState('')
  const [colPrecio, setColPrecio] = useState('')
  const [moneda, setMoneda] = useState('ARS')
  const [tasaCambio, setTasaCambio] = useState('')
  const [subiendo, setSubiendo] = useState(false)
  const [modalError, setModalError] = useState('')
  const [proveedoresSubidos, setProveedoresSubidos] = useState(() => new Set())
  const [guardandoPeriodo, setGuardandoPeriodo] = useState(false)
  const [successPeriodo, setSuccessPeriodo] = useState('')
  const [procesandoArchivo, setProcesandoArchivo] = useState('')

  const loadProveedores = useCallback(async () => {
    setLoadingProveedores(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/Proveedor`, { headers: getAuthHeaders() })
      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        setError('Error al cargar proveedores.')
        setProveedores([])
        return
      }
      const data = await res.json()
      setProveedores(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Error de conexión.')
      setProveedores([])
    } finally {
      setLoadingProveedores(false)
    }
  }, [])

  useEffect(() => {
    loadProveedores()
  }, [loadProveedores])

  const anios = () => {
    const actual = new Date().getFullYear()
    const opciones = [{ value: '', label: 'Seleccionar año' }]
    for (let a = actual; a >= actual - 5; a--) opciones.push({ value: String(a), label: String(a) })
    return opciones
  }

  const abrirModal = (proveedor) => {
    setProveedorSeleccionado(proveedor)
    setArchivo(null)
    setColCodigoBarra('')
    setColNombreArticulo('')
    setColPrecio('')
    setMoneda('ARS')
    setTasaCambio('')
    setModalError('')
    setModalVisible(true)
  }

  const cerrarModal = () => {
    setModalVisible(false)
    setProveedorSeleccionado(null)
    setArchivo(null)
    setModalError('')
  }

  const handleSubmitModal = async (e) => {
    e.preventDefault()
    setModalError('')
    if (!archivo) {
      setModalError('Seleccioná un archivo Excel.')
      return
    }
    if (!colPrecio) {
      setModalError('Seleccioná la columna de precio.')
      return
    }
    if (!colCodigoBarra && !colNombreArticulo) {
      setModalError('Seleccioná al menos una columna: código de barra o nombre artículo.')
      return
    }
    if (moneda === 'USD' && (!tasaCambio || Number(tasaCambio) <= 0)) {
      setModalError('Para USD ingresá la tasa de cambio.')
      return
    }
    setSubiendo(true)
    try {
      const formData = new FormData()
      formData.append('archivo', archivo)
      if (colCodigoBarra) formData.append('columnaCodigoBarra', colCodigoBarra)
      if (colNombreArticulo) formData.append('columnaNombreArticulo', colNombreArticulo)
      formData.append('columnaPrecio', colPrecio)
      formData.append('moneda', moneda)
      if (moneda === 'USD' && tasaCambio) formData.append('tasaCambio', tasaCambio.replace(',', '.'))
      if (periodoMes) formData.append('mes', periodoMes)
      if (periodoAnio) formData.append('anio', periodoAnio)
      if (proveedorSeleccionado) formData.append('proveedorId', proveedorSeleccionado.id ?? proveedorSeleccionado.Id)

      const token = localStorage.getItem('token')
      const res = await fetch(`${API_BASE_URL}/api/listas-precio/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })

      if (!res.ok) {
        if (res.status === 401) {
          redirectToLoginOn401()
          return
        }
        const data = await res.json().catch(() => ({}))
        setModalError(data.message || data.title || 'Error al subir la lista.')
        setSubiendo(false)
        return
      }
      const pid = proveedorSeleccionado?.id ?? proveedorSeleccionado?.Id
      if (pid != null) setProveedoresSubidos((s) => new Set(s).add(pid))
      cerrarModal()
      setSubiendo(false)
    } catch (err) {
      setModalError(err.message || 'Error al subir.')
      setSubiendo(false)
    }
  }

  const nombreProveedor = (p) => p?.razonSocial ?? p?.RazonSocial ?? p?.cuit ?? p?.Cuit ?? '—'

  const handleGuardarPeriodo = async () => {
    if (!periodoMes || !periodoAnio) {
      setError('Seleccioná mes y año del período.')
      return
    }
    setGuardandoPeriodo(true)
    setError('')
    setSuccessPeriodo('')
    setProcesandoArchivo('')
    try {
      const resPeriodo = await fetch(`${API_BASE_URL}/api/listas-precio/periodo`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ mes: parseInt(periodoMes, 10), anio: parseInt(periodoAnio, 10) }),
      })
      const dataPeriodo = await resPeriodo.json().catch(() => ({}))
      if (!resPeriodo.ok) {
        if (resPeriodo.status === 401) {
          redirectToLoginOn401()
          return
        }
        setError(dataPeriodo.message || dataPeriodo.title || 'Error al guardar el período.')
        setGuardandoPeriodo(false)
        return
      }

      const resListas = await fetch(
        `${API_BASE_URL}/api/listas-precio?mes=${periodoMes}&anio=${periodoAnio}`,
        { headers: getAuthHeaders() }
      )
      if (!resListas.ok) {
        if (resListas.status === 401) {
          redirectToLoginOn401()
          return
        }
        setSuccessPeriodo('Período guardado.')
        setGuardandoPeriodo(false)
        return
      }
      const listas = await resListas.json()
      const pendientes = Array.isArray(listas) ? listas.filter((doc) => !doc.procesado && !doc.Procesado) : []
      const total = pendientes.length

      for (let i = 0; i < pendientes.length; i++) {
        const doc = pendientes[i]
        const docId = doc.id ?? doc.Id
        setProcesandoArchivo(`Procesando archivo ${i + 1} de ${total}…`)
        const resProcesar = await fetch(`${API_BASE_URL}/api/listas-precio/${docId}/procesar`, {
          method: 'POST',
          headers: getAuthHeaders(),
        })
        if (!resProcesar.ok) {
          if (resProcesar.status === 401) {
            redirectToLoginOn401()
            return
          }
          setError(`Error al procesar ${doc.nombreArchivo || doc.NombreArchivo || 'archivo'}.`)
          setGuardandoPeriodo(false)
          setProcesandoArchivo('')
          return
        }
      }

      setProcesandoArchivo('')
      setSuccessPeriodo(total > 0 ? `Período guardado. ${total} archivo(s) procesados.` : 'Período guardado.')
    } catch (err) {
      setError(err.message || 'Error al guardar.')
      setProcesandoArchivo('')
    } finally {
      setGuardandoPeriodo(false)
    }
  }

  const isSubido = (p) => proveedoresSubidos.has(p?.id ?? p?.Id)

  return (
    <>
      <CCard>
        <CCardHeader>
          <strong>Lista de precios</strong>
        </CCardHeader>
        <CCardBody>
          {error && (
            <CAlert color="danger" dismissible onClose={() => setError('')}>
              {error}
            </CAlert>
          )}

          <CForm className="mb-4">
            <CRow className="g-3 align-items-end">
              <CCol md={3}>
                <CFormLabel>Período – Mes</CFormLabel>
                <CFormSelect
                  value={periodoMes}
                  onChange={(e) => setPeriodoMes(e.target.value)}
                  options={MESES}
                />
              </CCol>
              <CCol md={3}>
                <CFormLabel>Período – Año</CFormLabel>
                <CFormSelect
                  value={periodoAnio}
                  onChange={(e) => setPeriodoAnio(e.target.value)}
                  options={anios()}
                />
              </CCol>
            </CRow>
          </CForm>

          <h6 className="mb-3">Proveedores – subir lista en Excel</h6>
          {loadingProveedores ? (
            <div className="text-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : proveedores.length === 0 ? (
            <p className="text-body-secondary">No hay proveedores. Agregá alguno en Mis datos → Proveedores.</p>
          ) : (
            <CTable responsive hover>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>CUIT</CTableHeaderCell>
                  <CTableHeaderCell>Razón social</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 140 }} className="text-end">
                    Acción
                  </CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {proveedores.map((p) => (
                  <CTableRow key={p.id ?? p.Id}>
                    <CTableDataCell>{p.cuit ?? p.Cuit ?? '—'}</CTableDataCell>
                    <CTableDataCell>{nombreProveedor(p)}</CTableDataCell>
                    <CTableDataCell className="text-end">
                      {isSubido(p) ? (
                        <span className="text-success fw-semibold">Subido</span>
                      ) : (
                        <CButton color="primary" size="sm" onClick={() => abrirModal(p)}>
                          <CIcon icon={cilCloudUpload} className="me-1" />
                          Subir Excel
                        </CButton>
                      )}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          )}
          <div className="mt-3 d-flex flex-wrap align-items-center gap-2">
            <CButton
              color="success"
              onClick={handleGuardarPeriodo}
              disabled={guardandoPeriodo || !periodoMes || !periodoAnio}
            >
              {guardandoPeriodo ? <CSpinner size="sm" className="me-1" /> : null}
              Guardar todo
            </CButton>
            {procesandoArchivo && <span className="text-body-secondary small">{procesandoArchivo}</span>}
            {successPeriodo && <span className="text-success small">{successPeriodo}</span>}
          </div>
        </CCardBody>
      </CCard>

      <CModal alignment="center" visible={modalVisible} onClose={cerrarModal}>
        <CModalHeader>
          <CModalTitle>
            Subir lista – {proveedorSeleccionado ? nombreProveedor(proveedorSeleccionado) : ''}
          </CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmitModal}>
          <CModalBody>
            {modalError && (
              <CAlert color="danger" className="small py-2">{modalError}</CAlert>
            )}
            <div className="mb-3">
              <CFormLabel>Archivo Excel (.xlsx, .xls)</CFormLabel>
              <CFormInput
                type="file"
                accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                required
              />
            </div>
            <p className="small text-body-secondary mb-3">
              Indicá qué columna del Excel corresponde a cada dato (A, B, C, …).
            </p>
            <CRow className="g-2">
              <CCol xs={12}>
                <CFormLabel>Columna código de barra</CFormLabel>
                <CFormSelect
                  value={colCodigoBarra}
                  onChange={(e) => setColCodigoBarra(e.target.value)}
                  options={COLUMNAS}
                />
              </CCol>
              <CCol xs={12}>
                <CFormLabel>Columna nombre artículo</CFormLabel>
                <CFormSelect
                  value={colNombreArticulo}
                  onChange={(e) => setColNombreArticulo(e.target.value)}
                  options={COLUMNAS}
                />
              </CCol>
              <CCol xs={12}>
                <CFormLabel>Columna precio</CFormLabel>
                <CFormSelect
                  value={colPrecio}
                  onChange={(e) => setColPrecio(e.target.value)}
                  options={COLUMNAS}
                  required
                />
              </CCol>
              <CCol xs={12}>
                <CFormLabel>Moneda</CFormLabel>
                <CFormSelect
                  value={moneda}
                  onChange={(e) => setMoneda(e.target.value)}
                  options={[
                    { value: 'ARS', label: 'ARS' },
                    { value: 'USD', label: 'USD' },
                  ]}
                />
              </CCol>
              {moneda === 'USD' && (
                <CCol xs={12}>
                  <CFormLabel>Tasa de cambio (1 USD = X ARS)</CFormLabel>
                  <CFormInput
                    type="number"
                    step="0.0001"
                    min="0"
                    placeholder="Ej: 1050.50"
                    value={tasaCambio}
                    onChange={(e) => setTasaCambio(e.target.value)}
                  />
                </CCol>
              )}
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" type="button" onClick={cerrarModal} disabled={subiendo}>
              Cancelar
            </CButton>
            <CButton color="primary" type="submit" disabled={subiendo}>
              {subiendo ? <CSpinner size="sm" /> : 'Subir'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}

export default NuevaListaPrecios
