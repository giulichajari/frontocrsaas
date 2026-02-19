import React from 'react'
import { CCard, CCardBody, CCardHeader } from '@coreui/react'

const Historial = () => {
  return (
    <>
      <CCard>
        <CCardHeader>
          <strong>Historial</strong>
        </CCardHeader>
        <CCardBody>
          <p className="text-body-secondary mb-0">Historial de archivos subidos. Aquí se listarán los documentos cargados.</p>
        </CCardBody>
      </CCard>
    </>
  )
}

export default Historial
