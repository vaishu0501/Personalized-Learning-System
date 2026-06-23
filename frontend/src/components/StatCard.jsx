import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  trend,
  color = 'indigo', 
  sub 
}) {
  const colors = {
    indigo:  'bg-indigo-50  text-indigo-600  border-indigo-200',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    amber:   'bg-amber-50   text-amber-600  border-amber-200',
    red:     'bg-red-50     text-red-600    border-red-200',
    cyan:    'bg-cyan-50    text-cyan-600   border-cyan-200',
  }

  const trendColors = {
    indigo:  'text-indigo-600',
    emerald: 'text-emerald-600',
    amber:   'text-amber-600',
    red:     'text-red-600',
    cyan:    'text-cyan-600',
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-semibold ${trend > 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'}`}>
            {trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-3xl font-bold text-slate-900 mb-1">{value ?? '—'}</p>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      {sub && <p className="text-xs text-slate-500 mt-2">{sub}</p>}
    </div>
  )
}