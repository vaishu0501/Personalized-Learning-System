import { BookOpen, X, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import useRecommendStore from '../store/recommendStore'

const PRIORITY = {
  high:   { label: 'HIGH',   cls: 'bg-red-100 text-red-700' },
  medium: { label: 'MEDIUM', cls: 'bg-amber-100 text-amber-700' },
  low:    { label: 'LOW',    cls: 'bg-slate-100 text-slate-600' },
}

function getPriority(score) {
  if (score >= 1.5) return 'high'
  if (score >= 0.8) return 'medium'
  return 'low'
}

export default function RecommendCard({ rec, assessmentId }) {
  const { dismiss } = useRecommendStore()
  const navigate    = useNavigate()
  const p           = PRIORITY[getPriority(rec.priority_score)]

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
            <BookOpen size={18} className="text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h4 className="font-semibold text-slate-800 text-sm truncate">{rec.module_title}</h4>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.cls}`}>{p.label}</span>
            </div>
            <p className="text-xs text-slate-500 mb-2 leading-relaxed">{rec.reason}</p>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <span className="font-semibold text-red-500">{rec.priority_score?.toFixed?.(1) ?? '—'}</span>
              <span>priority score</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => dismiss(rec.id)}
          className="p-1.5 rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-50 transition-all flex-shrink-0"
        >
          <X size={16} />
        </button>
      </div>

      {assessmentId && (
        <button
          onClick={() => navigate(`/assessment/${assessmentId}`)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Start Revision <ArrowRight size={15} />
        </button>
      )}
    </div>
  )
}