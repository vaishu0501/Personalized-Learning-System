import { Navigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const HOME = { student: '/dashboard', teacher: '/teacher', admin: '/admin' }

export default function RoleGuard({ role, children }) {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated()) return <Navigate to="/login" replace />

  if (role && user?.role !== role) {
    return <Navigate to={HOME[user?.role] ?? '/login'} replace />
  }

  return children
}