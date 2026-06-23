import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { LogOut, ChevronLeft, ChevronRight, CheckSquare, RefreshCw, ArrowRight, AlertTriangle } from 'lucide-react'
import useAssessmentStore from '../store/assessmentStore'
import QuestionCard from '../components/QuestionCard'
import ScoreCircle from '../components/ScoreCircle'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AssessmentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    assessment,
    questions,
    answers,
    currentIndex,
    timer,
    result,
    loading,
    error,
    loadAssessment,
    selectAnswer,
    goToQuestion,
    startTimer,
    stopTimer,
    submitAssessment,
    reset,
  } = useAssessmentStore()

  // Initial load
  useEffect(() => {
    if (id) {
      loadAssessment(id)
    }
    return () => reset()
  }, [id, loadAssessment, reset])

  // Timer startup once questions are loaded and result is not submitted
  useEffect(() => {
    if (questions.length > 0 && !result && !loading) {
      startTimer()
    }
    return () => stopTimer()
  }, [questions, result, loading, startTimer, stopTimer])

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      goToQuestion(currentIndex - 1)
    }
  }

  const handleSubmit = () => {
    if (id) {
      submitAssessment(id)
    }
  }

  const handleRetake = () => {
    if (id) {
      loadAssessment(id)
    }
  }

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60)
    const remainingSecs = secs % 60
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`
  }

  if (loading && questions.length === 0) {
    return <LoadingSpinner fullPage />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-sm">
          <AlertTriangle className="mx-auto text-red-500 mb-4 animate-bounce" size={40} />
          <h3 className="font-display text-lg font-bold text-slate-800 mb-2">Error Loading Test</h3>
          <p className="text-sm text-slate-500 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors"
          >
            Go back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-sm">
          <AlertTriangle className="mx-auto text-amber-500 mb-4" size={40} />
          <h3 className="font-display text-lg font-bold text-slate-800 mb-2">Assessment is Empty</h3>
          <p className="text-sm text-slate-500 mb-6">There are no questions in this assessment test currently.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    )
  }

  // Results Screen
  if (result) {
    const isSuccess = result.score_percent >= 70
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 animate-fade-in">
        <div className="w-full max-w-xl bg-white border border-slate-100 rounded-3xl shadow-xl p-8 text-center space-y-6">
          <div>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider">
              Assessment Completed
            </span>
            <h2 className="font-display text-2xl font-black text-slate-800 mt-3">
              {assessment?.title || 'Practice Test'} Results
            </h2>
          </div>

          <div className="py-4">
            <ScoreCircle score={result.score_percent} size={180} />
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
            <div className="text-center border-r border-slate-200/50">
              <p className="text-2xl font-extrabold text-emerald-600">{result.correct}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Correct</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-red-500">{result.total - result.correct}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Wrong</p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleRetake}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 active:scale-[0.98] transition-all"
            >
              <RefreshCw size={16} /> Retake Test
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-md shadow-indigo-600/10"
            >
              View Recommendations <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]
  const isLastQuestion = currentIndex === questions.length - 1
  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Focus Mode Header */}
      <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-sm font-bold text-slate-800 truncate max-w-[200px] sm:max-w-xs">
            {assessment?.title || 'Practice Test'}
          </h2>
          <span className="h-4 w-px bg-slate-200" />
          <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-2 py-1 rounded-md">
            Q {currentIndex + 1} of {questions.length}
          </span>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 font-mono text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/50">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>{formatTime(timer)}</span>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all"
          >
            <LogOut size={14} /> Exit Focus
          </button>
        </div>
      </header>

      {/* Progress Bar top indicator */}
      <div className="w-full h-1 bg-slate-100">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Main Frame */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 max-w-4xl w-full mx-auto pb-24">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-xs flex items-center justify-center z-10 animate-fade-in">
            <LoadingSpinner />
          </div>
        )}

        <div className="w-full space-y-6">
          <QuestionCard
            question={currentQuestion}
            selectedAnswer={answers[currentQuestion.id] || null}
            onSelectAnswer={(answer) => selectAnswer(currentQuestion.id, answer)}
          />

          {/* Navigation controls */}
          <div className="flex justify-between items-center gap-4 pt-2">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 bg-white transition-all
                ${currentIndex === 0
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-slate-50 active:scale-95'}`}
            >
              <ChevronLeft size={16} /> Previous
            </button>

            {isLastQuestion ? (
              <button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all active:scale-95 shadow-md shadow-indigo-600/10"
              >
                <CheckSquare size={16} /> Submit Assessment
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-all active:scale-95 shadow-md shadow-indigo-600/10"
              >
                Next <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
