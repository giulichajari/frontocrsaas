import React from 'react'
import { CCard, CCardBody, CCardHeader } from '@coreui/react'

const Busqueda = () => {
  return (
    <>
      <CCard>
        <CCardHeader>
          <strong>Búsqueda</strong>
        </CCardHeader>
        <CCardBody>
          <p className="text-body-secondary mb-0">Búsqueda de productos o datos. Aquí irá el formulario de búsqueda.</p>
        </CCardBody>
      </CCard>
    </>
  )
}

export default Busqueda
