import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import RoleGuard from './components/RoleGuard'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'

// Pages
import LoginPage from './pages/LoginPage'
import StudentDashboard from './pages/StudentDashboard'
import AssessmentPage from './pages/AssessmentPage'
import TeacherDashboard from './pages/TeacherDashboard'
import AdminDashboard from './pages/AdminDashboard'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'

const HOME = { student: '/dashboard', teacher: '/teacher', admin: '/admin' }

// Role-based root redirector
function RootRedirect() {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  return <Navigate to={HOME[user?.role] ?? '/login'} replace />
}

// Shell Layout for dashboard and profile pages
function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar - fixed on desktop */}
      <Sidebar />

      {/* Main content area */}
      <div className="lg:ml-64">
        {/* Routes within AppLayout - Navbar is rendered per-page */}
        <Routes>
          {/* Student Pages */}
          <Route
            path="/dashboard"
            element={
              <RoleGuard role="student">
                <StudentDashboard />
              </RoleGuard>
            }
          />

          {/* Teacher Pages */}
          <Route
            path="/teacher"
            element={
              <RoleGuard role="teacher">
                <TeacherDashboard />
              </RoleGuard>
            }
          />

          {/* Admin Pages */}
          <Route
            path="/admin"
            element={
              <RoleGuard role="admin">
                <AdminDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RoleGuard role="admin">
                <AdminDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/admin/subjects"
            element={
              <RoleGuard role="admin">
                <AdminDashboard />
              </RoleGuard>
            }
          />

          {/* Profile Page (shared protected) */}
          <Route
            path="/profile"
            element={
              <RoleGuard>
                <ProfilePage />
              </RoleGuard>
            }
          />

          {/* Fallback catches in shell */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<LoginPage />} />

        {/* Assessment Focus Mode (Guarded, no Shell) */}
        <Route
          path="/assessment/:id"
          element={
            <RoleGuard role="student">
              <AssessmentPage />
            </RoleGuard>
          }
        />

        {/* Shell protected Layout handler */}
        <Route path="/*" element={<AppLayout />} />

        {/* Root Redirect handler */}
        <Route path="/" element={<RootRedirect />} />
      </Routes>
    </Router>
  )
}
