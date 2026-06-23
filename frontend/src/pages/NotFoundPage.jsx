import { useNavigate } from 'react-router-dom'
import { GraduationCap, ArrowLeft, Home } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center select-none animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white mb-6 shadow-md shadow-indigo-600/10">
        <GraduationCap size={32} />
      </div>

      <h1 className="text-7xl font-extrabold font-display text-indigo-600 leading-none mb-4">
        404
      </h1>
      
      <h2 className="text-xl font-bold text-slate-800 mb-2">
        Page Not Found
      </h2>
      
      <p className="text-sm text-slate-500 max-w-sm mb-8 leading-relaxed">
        The page you are looking for does not exist, or you do not have permission to view it.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center gap-2 px-5 py-3 border border-slate-200 text-slate-600 hover:bg-slate-100/50 rounded-xl text-sm font-semibold transition-all active:scale-95 bg-white"
        >
          <ArrowLeft size={16} /> Go Back
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all active:scale-95 shadow-indigo-600/10"
        >
          <Home size={16} /> Back to Dashboard
        </button>
      </div>
    </div>
  )
}
