/**
 * Si la API devuelve 401 (sesión expirada), limpia el token y redirige al login.
 * Usar en cada fetch cuando res.status === 401.
 */
export function redirectToLoginOn401() {
  localStorage.removeItem('token')
  window.location.hash = '#/login'
}

export function getAuthHeaders() {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}
