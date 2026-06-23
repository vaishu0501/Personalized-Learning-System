import axios from 'axios'

const api = axios.create({ baseURL: '' })

api.interceptors.request.use(config => {
  try {
    config.headers = config.headers || {}
    const stored = JSON.parse(localStorage.getItem('pls-auth') || '{}')
    const token = stored?.state?.token || stored?.value?.token || stored?.token
    if (typeof token === 'string' && token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {}
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pls-auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api