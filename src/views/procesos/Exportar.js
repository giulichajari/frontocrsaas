import React from 'react'
import { CCard, CCardBody, CCardHeader } from '@coreui/react'

const Exportar = () => {
  return (
    <>
      <CCard>
        <CCardHeader>
          <strong>Exportar</strong>
        </CCardHeader>
        <CCardBody>
          <p className="text-body-secondary mb-0">Exportar datos o listas. Aquí irá la opción de exportación.</p>
        </CCardBody>
      </CCard>
    </>
  )
}

export default Exportar
