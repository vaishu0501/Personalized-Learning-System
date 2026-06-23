import { useEffect, useState } from 'react'
import { Key, Calendar, Award, Shield, CheckCircle2, Lock, AlertCircle } from 'lucide-react'
import useAuthStore from '../store/authStore'
import api from '../api/client'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'

export default function ProfilePage() {
  const { user } = useAuthStore()

  // Form State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formLoading, setFormLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Role stats state
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)

  // Load stats dynamically depending on role
  const loadRoleStats = async () => {
    if (!user) return
    setStatsLoading(true)
    try {
      if (user.role === 'student') {
        const res = await api.get('/api/student/dashboard')
        setStats({
          primaryVal: `${res.data.avg_score}%`,
          primaryLbl: 'Average Score',
          secondaryVal: `${res.data.modules_completed} / ${res.data.total_modules}`,
          secondaryLbl: 'Modules Completed',
          thirdVal: res.data.subject_summary?.length ?? 0,
          thirdLbl: 'Subjects Studied',
          color: res.data.avg_score >= 70 ? 'emerald' : res.data.avg_score >= 50 ? 'amber' : 'red',
        })
      } else if (user.role === 'teacher') {
        const res = await api.get('/api/teacher/class/overview')
        const atRisk = res.data.overview?.filter((s) => s.avg_score < 50 && s.modules_done > 0).length ?? 0
        setStats({
          primaryVal: res.data.overview?.length ?? 0,
          primaryLbl: 'Students Assigned',
          secondaryVal: `${res.data.class_avg}%`,
          secondaryLbl: 'Class Average',
          thirdVal: atRisk,
          thirdLbl: 'At Risk Students',
          color: 'emerald',
        })
      } else if (user.role === 'admin') {
        const res = await api.get('/api/admin/stats')
        setStats({
          primaryVal: res.data.total_students,
          primaryLbl: 'Total Students',
          secondaryVal: res.data.total_teachers,
          secondaryLbl: 'Total Teachers',
          thirdVal: res.data.total_subjects,
          thirdLbl: 'Total Subjects',
          color: 'indigo',
        })
      }
    } catch (err) {
      console.error('Failed to load profile stats:', err)
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    loadRoleStats()
  }, [user])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setSuccessMsg('')
    setErrorMsg('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg('All fields are required.')
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.')
      return
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.')
      return
    }

    setFormLoading(true)
    try {
      const res = await api.post('/api/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword
      })
      setSuccessMsg(res.data.message || 'Password updated successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to update password.')
    } finally {
      setFormLoading(false)
    }
  }

  // Get dynamic colors for role
  const getRoleColor = (role) => {
    if (role === 'admin') return { avatar: 'bg-gradient-to-br from-amber-500 to-amber-600', bg: 'bg-amber-50', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-800' }
    if (role === 'teacher') return { avatar: 'bg-gradient-to-br from-emerald-500 to-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800' }
    return { avatar: 'bg-gradient-to-br from-indigo-500 to-indigo-600', bg: 'bg-indigo-50', text: 'text-indigo-700', badge: 'bg-indigo-100 text-indigo-800' }
  }

  const roleColor = getRoleColor(user?.role)

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar title="Profile" />

      <div className="max-w-7xl mx-auto p-4 lg:p-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
          <p className="text-slate-600 mt-1">Manage your account and security settings</p>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 ${roleColor.avatar}`}>
              {user?.name?.[0]?.toUpperCase()}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-slate-900">{user?.name}</h2>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${roleColor.badge}`}>
                  {user?.role}
                </span>
              </div>
              <p className="text-slate-600 mb-3">{user?.email}</p>
              <p className="text-sm text-slate-500">
                <Calendar size={14} className="inline mr-1" /> 
                Joined {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Performance Stats */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Performance Overview</h3>
          {statsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
              <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
              <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            </div>
          ) : stats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard icon={Award} label={stats.primaryLbl} value={stats.primaryVal} color={stats.color} />
              <StatCard icon={CheckCircle2} label={stats.secondaryLbl} value={stats.secondaryVal} color="indigo" />
              <StatCard icon={Shield} label={stats.thirdLbl} value={stats.thirdVal} color="cyan" />
            </div>
          ) : null}
        </div>

        {/* Settings Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Change Password Form - Takes 2 columns on large screens */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <Key size={20} className="text-indigo-600" />
              Update Password
            </h3>

            <form onSubmit={handleChangePassword} className="space-y-4">
              {successMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm rounded-lg flex gap-3">
                  <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-900 text-sm rounded-lg flex gap-3">
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                  />
                  <Lock size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                  />
                  <Lock size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Confirm New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                  />
                  <Lock size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 mt-6"
              >
                {formLoading ? 'Saving...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Security Info Card */}
          <div className={`${roleColor.bg} rounded-2xl border border-slate-200 p-6`}>
            <div className="flex items-start gap-3 mb-4">
              <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center`}>
                <Shield size={20} className={roleColor.text} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Security</h4>
                <p className={`text-xs ${roleColor.text} opacity-80`}>Account Protection</p>
              </div>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Your password is securely encrypted and stored. We recommend changing your password periodically for enhanced security.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-600">Last updated: N/A</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
