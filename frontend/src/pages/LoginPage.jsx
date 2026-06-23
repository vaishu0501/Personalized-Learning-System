import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, GraduationCap, Award, BookOpen, CheckCircle, AlertCircle } from 'lucide-react'
import useAuthStore from '../store/authStore'
import api from '../api/client'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()

  // State toggling
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  // Form Fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student') // student | teacher | admin

  // Inline Validation Errors
  const [errors, setErrors] = useState({})

  const validate = () => {
    const tempErrors = {}
    if (isRegister && !name.trim()) tempErrors.name = 'Name is required'
    if (!email.trim()) {
      tempErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Invalid email address'
    }
    if (!password) {
      tempErrors.password = 'Password is required'
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters'
    }
    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setApiError('')
    if (!validate()) return

    setLoading(true)
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login'
      const payload = isRegister 
        ? { name, email, password, role } 
        : { email, password }

      const res = await api.post(endpoint, payload)
      login(res.data.token, res.data.user)

      // Role-based redirects
      if (res.data.user.role === 'student') {
        navigate('/dashboard')
      } else if (res.data.user.role === 'teacher') {
        navigate('/teacher')
      } else if (res.data.user.role === 'admin') {
        navigate('/admin')
      }
    } catch (err) {
      setApiError(err.response?.data?.error || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setIsRegister(!isRegister)
    setApiError('')
    setErrors({})
    setName('')
    setEmail('')
    setPassword('')
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      
      {/* Left side: branding/tagline/achievements */}
      <div className="md:w-1/2 bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-800 text-white flex flex-col justify-between p-8 md:p-12 relative overflow-hidden select-none">
        {/* Abstract background blobs */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[70%] h-[70%] rounded-full bg-indigo-900/30 blur-3xl" />

        {/* Top Header */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md">
            <GraduationCap size={24} className="text-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">PLS — Personalized Learning</span>
        </div>

        {/* Middle Tagline & Tag */}
        <div className="my-auto py-12 md:py-0 relative z-10 max-w-md">
          <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-semibold tracking-wider uppercase backdrop-blur-md border border-white/10 mb-4 inline-block">
            Next-Gen Edtech
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold font-display leading-tight tracking-tight mb-4">
            Learn Smarter.<br />Not Harder.
          </h2>
          <p className="text-indigo-100 text-base leading-relaxed">
            Unleash your full potential with interactive, dynamic diagnostic tests, and instant personal roadmap adjustments tailored to your specific focus areas.
          </p>
        </div>

        {/* Bottom achievement cards */}
        <div className="relative z-10 space-y-4">
          <div className="flex gap-4 items-center p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md shadow-sm transform translate-x-2 hover:translate-x-4 transition-transform duration-300">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Award size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Top Achievement</p>
              <p className="text-sm font-bold text-white">Daily Streak: 12 Days Completed!</p>
            </div>
          </div>
          <div className="flex gap-4 items-center p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md shadow-sm transform -translate-x-2 hover:translate-x-0 transition-transform duration-300">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Skill Upgrade</p>
              <p className="text-sm font-bold text-white">Algebra Essentials score reached 85%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Login / Register card container */}
      <div className="md:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          
          {/* Form Title & Switcher */}
          <div className="mb-8 text-center md:text-left">
            <h1 className="font-display text-2xl font-bold text-slate-800 mb-2">
              {isRegister ? 'Create an Account' : 'Welcome Back'}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              {isRegister ? 'Already have an account? ' : 'New to PLS? '}
              <button
                onClick={toggleMode}
                className="text-indigo-600 hover:text-indigo-700 font-bold transition-colors underline"
              >
                {isRegister ? 'Login Here' : 'Register Here'}
              </button>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Global API error notification */}
            {apiError && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-medium flex gap-2.5 items-start">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            {/* Name Field (Register only) */}
            {isRegister && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border bg-slate-50 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 focus:bg-white text-slate-800 font-medium
                    ${errors.name ? 'border-red-400 bg-red-50/20' : 'border-slate-200'}`}
                />
                {errors.name && <p className="text-xs text-red-500 font-medium">{errors.name}</p>}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border bg-slate-50 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 focus:bg-white text-slate-800 font-medium
                  ${errors.email ? 'border-red-400 bg-red-50/20' : 'border-slate-200'}`}
              />
              {errors.email && <p className="text-xs text-red-500 font-medium">{errors.email}</p>}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-4 pr-11 py-3 rounded-xl border bg-slate-50 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 focus:bg-white text-slate-800 font-medium
                    ${errors.password ? 'border-red-400 bg-red-50/20' : 'border-slate-200'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 font-medium">{errors.password}</p>}
            </div>

            {/* Role selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                I am a...
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['student', 'teacher', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold uppercase tracking-wider transition-all
                      ${role === r
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm tracking-wide shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle size={16} />
                  {isRegister ? 'Register' : 'Login'}
                </>
              )}
            </button>
          </form>

        </div>
      </div>
      
    </div>
  )
}
