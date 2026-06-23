import { useEffect, useState } from 'react'
import { Calculator, Atom, BookOpen, AlertCircle, Award, CheckCircle2, BookOpenCheck, TrendingUp, Target } from 'lucide-react'
import useDashboardStore from '../store/dashboardStore'
import useRecommendStore from '../store/recommendStore'
import StatCard from '../components/StatCard'
import ProgressBar from '../components/ProgressBar'
import RecommendCard from '../components/RecommendCard'
import ScoreBadge from '../components/ScoreBadge'
import EmptyState from '../components/EmptyState'
import Navbar from '../components/Navbar'
import ErrorState from '../components/ErrorState'

const SUBJECT_ICONS = {
  Mathematics: Calculator,
  Science: Atom,
}

export default function StudentDashboard() {
  const { stats, subjectSummary, modules, recentActivity, loading, error, fetchDashboard } = useDashboardStore()
  const { recommendations, loading: recsLoading, fetchRecommendations } = useRecommendStore()

  useEffect(() => {
    fetchDashboard()
    fetchRecommendations()
  }, [fetchDashboard, fetchRecommendations])

  // Helper to find first assessment ID in a module
  const getAssessmentId = (moduleId) => {
    const mod = modules.find((m) => m.id === moduleId)
    return mod?.assessments?.[0]?.id || null
  }

  const handleRetry = () => {
    fetchDashboard()
    fetchRecommendations()
  }

  const avgScore = stats?.avg_score ?? 0
  const scoreColor = avgScore >= 70 ? 'emerald' : avgScore >= 50 ? 'amber' : 'red'

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar title="Dashboard" />
        <div className="max-w-7xl mx-auto p-4 lg:p-8">
          <ErrorState
            title="Failed to Load Dashboard"
            description={error}
            onRetry={handleRetry}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar title="Dashboard" />

      <div className="max-w-7xl mx-auto p-4 lg:p-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Learning Dashboard</h1>
          <p className="text-slate-600 mt-1">Track your progress and stay on top of your learning goals</p>
        </div>

        {/* Top Stats */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              icon={Award}
              label="Overall Average Score"
              value={`${avgScore}%`}
              color={scoreColor}
            />
            <StatCard
              icon={CheckCircle2}
              label="Modules Completed"
              value={`${stats?.modules_completed ?? 0} / ${stats?.total_modules ?? 0}`}
              color="indigo"
            />
            <StatCard
              icon={BookOpenCheck}
              label="Subjects Studied"
              value={subjectSummary?.length ?? 0}
              color="cyan"
            />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Cols: Subject Performance + Focus Areas */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Subject Performance */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-600" />
                Subject Performance
              </h2>

              {loading ? (
                <div className="space-y-4">
                  <div className="h-16 bg-slate-100 animate-pulse rounded-lg" />
                  <div className="h-16 bg-slate-100 animate-pulse rounded-lg" />
                </div>
              ) : subjectSummary.length === 0 ? (
                <EmptyState title="No Subject Progress" description="You have not attempted any subjects yet. Start an assessment to see your progress." />
              ) : (
                <div className="space-y-4">
                  {subjectSummary.map((sub) => {
                    const Icon = SUBJECT_ICONS[sub.subject] || BookOpen
                    const needsWork = sub.avg_score < 50

                    return (
                      <div
                        key={sub.subject_id}
                        className="p-4 border border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50/30 transition-all"
                      >
                        <div className="flex items-start gap-4 mb-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0">
                            <Icon size={20} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-semibold text-slate-900">{sub.subject}</h4>
                              <div className="flex items-center gap-2">
                                <span className={`text-sm font-bold ${sub.avg_score >= 70 ? 'text-emerald-600' : sub.avg_score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                  {sub.avg_score}%
                                </span>
                                {needsWork && (
                                  <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                                    Needs Work
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <ProgressBar label="" value={sub.avg_score} showLabel={false} />
                        <p className="text-xs text-slate-500 mt-2">{sub.modules_attempted} modules attempted</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Focus Areas Recommendations */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                <Target size={20} className="text-indigo-600" />
                Recommended Focus Areas
              </h2>

              {recsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="h-32 bg-slate-100 animate-pulse rounded-lg" />
                  <div className="h-32 bg-slate-100 animate-pulse rounded-lg" />
                </div>
              ) : recommendations.length === 0 ? (
                <EmptyState
                  title="No Recommendations Yet"
                  description="Complete an assessment to get personalized recommendations."
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendations.map((rec) => (
                    <RecommendCard
                      key={rec.id}
                      rec={rec}
                      assessmentId={getAssessmentId(rec.module_id)}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right 1 Col: Recent Assessments */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <BookOpen size={20} className="text-indigo-600" />
              Recent Activity
            </h2>

            {loading ? (
              <div className="space-y-3">
                <div className="h-12 bg-slate-100 animate-pulse rounded-lg" />
                <div className="h-12 bg-slate-100 animate-pulse rounded-lg" />
                <div className="h-12 bg-slate-100 animate-pulse rounded-lg" />
              </div>
            ) : recentActivity.length === 0 ? (
              <EmptyState title="No Assessments Yet" description="Your activity history will appear here after you complete an assessment." />
            ) : (
              <div className="space-y-3">
                {recentActivity.map((act) => (
                  <div key={act.id} className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <p className="text-sm font-medium text-slate-900 truncate">{act.moduleName}</p>
                      <span className={`text-xs font-bold flex-shrink-0 ${act.score >= 70 ? 'text-emerald-600' : act.score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {act.score}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">{act.date}</p>
                      <ScoreBadge score={act.score} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}
