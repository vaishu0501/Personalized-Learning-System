import { NavLink, useNavigate } from 'react-router-dom'
import { BookOpen, LayoutDashboard, User, Users, Shield, LogOut, GraduationCap, Menu, X } from 'lucide-react'
import { useState } from 'react'
import useAuthStore from '../store/authStore'

const NAV = {
  student: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/profile',   icon: User,            label: 'Profile' },
  ],
  teacher: [
    { to: '/teacher', icon: Users,         label: 'My Classes' },
    { to: '/profile', icon: User,          label: 'Profile' },
  ],
  admin: [
    { to: '/admin',          icon: LayoutDashboard,  label: 'Overview' },
    { to: '/admin/users',    icon: Users,           label: 'Users' },
    { to: '/admin/subjects', icon: BookOpen,        label: 'Subjects' },
    { to: '/profile',        icon: User,            label: 'Profile' },
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const links = NAV[user?.role] ?? []

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center shadow-md">
          <GraduationCap size={22} className="text-white" />
        </div>
        <div>
          <span className="font-bold text-slate-800">PLS</span>
          <p className="text-xs text-slate-400">Learning System</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-3">Menu</p>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to} to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
               ${isActive
                 ? 'bg-indigo-600 text-white shadow-md'
                 : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User Profile + Logout */}
      <div className="px-4 py-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout()
            setMobileOpen(false)
          }}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-all"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 hover:bg-slate-100 rounded-lg transition-colors"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-20"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`lg:hidden fixed left-0 top-0 h-full w-64 bg-white z-30 transform transition-transform duration-300 flex flex-col ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile bottom nav spacer */}
      <div className="lg:hidden h-20" />
    </>
  )
}