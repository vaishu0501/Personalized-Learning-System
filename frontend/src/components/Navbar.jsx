import { Bell, Search } from 'lucide-react'
import { useState } from 'react'
import useAuthStore from '../store/authStore'
import NotificationDrawer from './NotificationDrawer'

const ROLE_COLORS = {
  student: 'bg-indigo-100 text-indigo-700',
  teacher: 'bg-emerald-100 text-emerald-700',
  admin: 'bg-amber-100 text-amber-700',
}

export default function Navbar({ title, onSearch }) {
  const { user } = useAuthStore()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e) => {
    const value = e.target.value
    setSearchQuery(value)
    onSearch?.(value)
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky z-20">
        {/* Left: Title */}
        <div className="flex items-center gap-4 flex-1 lg:ml-64">
          <h1 className="text-lg font-bold text-slate-800 hidden sm:block">{title}</h1>
        </div>

        {/* Right: Search, Notifications, Profile */}
        <div className="flex items-center gap-4">
          {/* Search bar - hidden on mobile */}
          <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 flex-1 max-w-xs">
            <Search size={16} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={handleSearch}
              className="bg-transparent text-sm outline-none w-full text-slate-700 placeholder-slate-400"
            />
          </div>

          {/* Notifications */}
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Notifications"
          >
            <Bell size={20} className="text-slate-600" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
          </button>

          {/* User Profile Badge */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-800">{user?.name}</p>
              <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold capitalize ${ROLE_COLORS[user?.role] ?? ''}`}>
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Notification Drawer */}
      <NotificationDrawer isOpen={notificationsOpen} onClose={() => setNotificationsOpen(false)} />

      {/* Spacer for fixed navbar */}
      <div className="h-16" />
    </>
  )
}