export default function QuestionCard({ question, selectedAnswer, onSelectAnswer }) {
  if (!question) return null

  const optionLabels = ['A', 'B', 'C', 'D']

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm animate-fade-in">
      <div className="mb-6">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 mb-3">
          {question.sub_topic || 'General'}
        </span>
        <h3 className="text-lg font-bold text-slate-800 leading-snug">
          {question.question_text}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {question.options?.map((option, idx) => {
          const isSelected = selectedAnswer === option
          const label = optionLabels[idx] || ''

          return (
            <button
              key={option}
              onClick={() => onSelectAnswer(option)}
              className={`flex items-start gap-4 p-4 rounded-xl border text-left transition-all duration-200 group
                ${isSelected
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                  : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50/30'}`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold transition-colors
                  ${isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}`}
              >
                {label}
              </div>
              <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-slate-800' : 'text-slate-600'}`}>
                {option}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
