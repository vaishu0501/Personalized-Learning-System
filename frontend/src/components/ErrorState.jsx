import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorState({ 
  title = "Something went wrong", 
  description = "An error occurred while loading this page. Please try again.", 
  onRetry,
  icon: Icon = AlertCircle,
  action = "Retry"
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
        <Icon className="w-8 h-8 text-red-600" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2 text-center">{title}</h3>
      <p className="text-slate-500 text-center mb-6 max-w-md">{description}</p>
      <div className="flex gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            <RefreshCw size={16} /> {action}
          </button>
        )}
        <a
          href="/"
          className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium"
        >
          Go Home
        </a>
      </div>
    </div>
  )
}
