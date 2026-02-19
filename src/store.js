import { legacy_createStore as createStore } from 'redux'

const initialState = {
  sidebarShow: true,
  theme: 'light',
  auth: {
    token: localStorage.getItem('token'),
    user: null,
  },
}

const changeState = (state = initialState, { type, ...rest }) => {
  switch (type) {
    case 'set':
      return { ...state, ...rest }
    case 'auth/set':
      return {
        ...state,
        auth: {
          token: rest.token ?? state.auth?.token,
          user: rest.user ?? state.auth?.user,
        },
      }
    case 'auth/logout':
      localStorage.removeItem('token')
      localStorage.removeItem('userData')
      return {
        ...state,
        auth: { token: null, user: null },
      }
    default:
      return state
  }
}

const store = createStore(changeState)
export default store
