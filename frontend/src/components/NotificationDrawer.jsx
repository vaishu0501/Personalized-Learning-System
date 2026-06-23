import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { useState } from 'react'

const NOTIFICATION_TYPES = {
  success: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  error: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50' },
}

export default function NotificationDrawer({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'success', title: 'User created', description: 'John Smith has been added successfully', timestamp: '2 min ago', read: false },
    { id: 2, type: 'info', title: 'System update', description: 'Database maintenance scheduled', timestamp: '1 hour ago', read: false },
    { id: 3, type: 'success', title: 'Subject assigned', description: 'Mathematics added to 5 students', timestamp: '3 hours ago', read: true },
  ])

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ))
  }

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id))
  }

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />}
      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-xl transform transition-transform duration-300 z-50 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Notifications</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-slate-500">{unreadCount} unread</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-slate-500">No notifications</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map(notification => {
                const { icon: Icon, color, bg } = NOTIFICATION_TYPES[notification.type]
                return (
                  <div
                    key={notification.id}
                    className={`p-4 border-l-4 ${!notification.read ? 'border-indigo-600 bg-indigo-50/50' : 'border-transparent'}`}
                  >
                    <div className="flex gap-3">
                      <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${bg}`}>
                        <Icon size={18} className={color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-medium text-slate-800">{notification.title}</h3>
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{notification.description}</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-slate-400">{notification.timestamp}</p>
                          {!notification.read && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
