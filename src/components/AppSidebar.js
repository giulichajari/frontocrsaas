import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarFooter,
  CSidebarHeader,
  CSidebarToggler,
} from '@coreui/react'

import { AppSidebarNav } from './AppSidebarNav'
import { API_BASE_URL } from '../config'

// sidebar nav config
import navigation from '../_nav'

const logoUrl = (path) => {
  if (!path) return undefined
  if (path.startsWith('http')) return path
  const base = API_BASE_URL.replace(/\/$/, '')
  return path.startsWith('/') ? base + path : base + '/' + path
}

const AppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)
  const [logo, setLogo] = useState(null)
  const [staticLogoFailed, setStaticLogoFailed] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    fetch(`${API_BASE_URL}/api/empresa`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.logo != null && setLogo(data.logo))
      .catch(() => {})
  }, [])

  const showStaticLogo = !logo && !staticLogoFailed
  const showTextFallback = !logo && staticLogoFailed

  const brandContent = logo ? (
    <>
      <img
        src={logoUrl(logo)}
        alt="Logo"
        height={32}
        className="sidebar-brand-full d-none d-md-block"
      />
      <img
        src={logoUrl(logo)}
        alt="Logo"
        height={28}
        className="sidebar-brand-narrow d-md-none"
      />
    </>
  ) : showStaticLogo ? (
    <>
      <img
        src="/logo.svg"
        alt="storeio"
        height={32}
        className="sidebar-brand-full d-none d-md-block"
        onError={() => setStaticLogoFailed(true)}
      />
      <img
        src="/logo.svg"
        alt="storeio"
        height={28}
        className="sidebar-brand-narrow d-md-none"
        onError={() => setStaticLogoFailed(true)}
      />
    </>
  ) : (
    <>
      <span className="sidebar-brand-full d-none d-md-block fw-semibold text-white small">storeio/suppliers</span>
      <span className="sidebar-brand-narrow d-md-none fw-semibold text-white" style={{ fontSize: '0.9rem' }}>storeio</span>
    </>
  )

  return (
    <CSidebar
      className="border-end"
      colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch({ type: 'set', sidebarShow: visible })
      }}
    >
      <CSidebarHeader className="border-bottom">
        <CSidebarBrand to="/" className="text-decoration-none">
          {brandContent}
        </CSidebarBrand>
        <CCloseButton
          className="d-lg-none"
          dark
          onClick={() => dispatch({ type: 'set', sidebarShow: false })}
        />
      </CSidebarHeader>
      <AppSidebarNav items={navigation} />
      <CSidebarFooter className="border-top d-none d-lg-flex">
        <CSidebarToggler
          onClick={() => dispatch({ type: 'set', sidebarUnfoldable: !unfoldable })}
        />
      </CSidebarFooter>
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
