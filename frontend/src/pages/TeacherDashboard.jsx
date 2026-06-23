import { useEffect, useState } from 'react'
import { Users, BarChart3, AlertCircle, BookOpen, Mail, UserCheck, CheckCircle2, AlertTriangle, Send, TrendingDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../api/client'
import StatCard from '../components/StatCard'
import ScoreBadge from '../components/ScoreBadge'
import Drawer from '../components/Drawer'
import EmptyState from '../components/EmptyState'
import Navbar from '../components/Navbar'
import ErrorState from '../components/ErrorState'

export default function TeacherDashboard() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [classStats, setClassStats] = useState({ class_avg: 0, overview: [] })

  // Drawer & Detail states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [studentPerformance, setStudentPerformance] = useState(null)

  // Revision Assign form state
  const [assigning, setAssigning] = useState(false)
  const [selectedModuleId, setSelectedModuleId] = useState('')
  const [customReason, setCustomReason] = useState('')
  const [assignSuccess, setAssignSuccess] = useState('')
  const [assignError, setAssignError] = useState('')

  // Load teacher class overview
  const loadClassOverview = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/api/teacher/class/overview')
      setClassStats(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch class overview.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClassOverview()
  }, [])

  // Open drawer and load specific student's details
  const handleViewDetails = async (studentId) => {
    setIsDrawerOpen(true)
    setDetailLoading(true)
    setStudentPerformance(null)
    setAssignSuccess('')
    setAssignError('')
    setSelectedModuleId('')
    setCustomReason('')

    try {
      const res = await api.get(`/api/teacher/student/${studentId}/performance`)
      setStudentPerformance(res.data)
      
      // Auto select first weak module if present
      const firstWeak = res.data.subjects?.[0]?.weak_modules?.[0]
      if (firstWeak) {
        setSelectedModuleId(firstWeak.module_id)
      } else {
        const firstMod = res.data.subjects?.[0]?.modules?.[0]
        if (firstMod) setSelectedModuleId(firstMod.module_id)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setDetailLoading(false)
    }
  }

  // Handle assigning revision recommendations
  const handleAssignRevision = async (e) => {
    e.preventDefault()
    if (!selectedModuleId || !studentPerformance?.student?.id) return

    setAssigning(true)
    setAssignSuccess('')
    setAssignError('')

    try {
      await api.post('/api/teacher/assign-recommendation', {
        student_id: studentPerformance.student.id,
        module_id: selectedModuleId,
        reason: customReason.trim() || undefined
      })
      setAssignSuccess('Revision task assigned successfully!')
      setCustomReason('')
    } catch (err) {
      setAssignError(err.response?.data?.error || 'Failed to assign revision.')
    } finally {
      setAssigning(false)
    }
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar title="Class Overview" />
        <div className="max-w-7xl mx-auto p-4 lg:p-8">
          <ErrorState
            title="Failed to Load Class Overview"
            description={error}
            onRetry={loadClassOverview}
          />
        </div>
      </div>
    )
  }

  // Calculate metrics
  const totalStudents = classStats.overview?.length ?? 0
  const classAvg = classStats.class_avg ?? 0
  const atRiskStudents = classStats.overview?.filter((s) => s.avg_score < 50 && s.modules_done > 0).length ?? 0

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar title="Class Overview" />

      <div className="max-w-7xl mx-auto p-4 lg:p-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Class Overview</h1>
          <p className="text-slate-600 mt-1">Monitor performance and identify students who need support</p>
        </div>

        {/* Stats row */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
            <div className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              icon={Users}
              label="Total Students"
              value={totalStudents}
              color="indigo"
            />
            <StatCard
              icon={BarChart3}
              label="Class Average"
              value={`${classAvg}%`}
              color={classAvg >= 70 ? 'emerald' : classAvg >= 50 ? 'amber' : 'red'}
            />
            <StatCard
              icon={AlertTriangle}
              label="At Risk Students"
              value={atRiskStudents}
              color={atRiskStudents > 0 ? 'red' : 'emerald'}
            />
          </div>
        )}

        {/* Students Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
            <Users size={20} className="text-indigo-600" />
            Assigned Students
          </h2>

          {loading ? (
            <div className="space-y-4">
              <div className="h-12 bg-slate-100 animate-pulse rounded-lg" />
              <div className="h-12 bg-slate-100 animate-pulse rounded-lg" />
              <div className="h-12 bg-slate-100 animate-pulse rounded-lg" />
            </div>
          ) : totalStudents === 0 ? (
            <EmptyState title="No Assigned Students" description="You do not have any students assigned to your class yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Student Name</th>
                    <th className="text-center py-3 px-4 font-semibold text-slate-700">Avg Score</th>
                    <th className="text-center py-3 px-4 font-semibold text-slate-700">Modules Done</th>
                    <th className="text-center py-3 px-4 font-semibold text-slate-700">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-slate-700">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classStats.overview.map((student) => (
                    <tr key={student.student_id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                            {student.student_name?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-medium text-slate-900">{student.student_name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`font-bold ${student.modules_done > 0 && student.avg_score >= 70 ? 'text-emerald-600' : student.modules_done > 0 && student.avg_score >= 50 ? 'text-amber-600' : student.modules_done > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                          {student.modules_done > 0 ? `${student.avg_score}%` : '—'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center font-medium text-slate-600">
                        {student.modules_done}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <ScoreBadge score={student.modules_done > 0 ? student.avg_score : null} />
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => handleViewDetails(student.student_id)}
                          className="px-3 py-1.5 rounded-lg border border-indigo-200 hover:border-indigo-600 hover:bg-indigo-50 text-indigo-600 text-xs font-semibold transition-all active:scale-95"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Student Detail Drawer */}
        <Drawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          title={studentPerformance ? `${studentPerformance.student?.name}` : 'Loading...'}
        >
          {detailLoading ? (
            <div className="flex items-center justify-center py-24">
              <div className="animate-spin">
                <div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full" />
              </div>
            </div>
          ) : (
            studentPerformance && (
              <div className="space-y-6">
                
                {/* Contact Info */}
                <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-lg flex items-start gap-3">
                  <Mail className="text-indigo-600 flex-shrink-0 mt-0.5" size={16} />
                  <div>
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Email</p>
                    <p className="font-medium text-slate-900 text-sm mt-1">{studentPerformance.student?.email}</p>
                  </div>
                </div>

                {/* Subject Breakdown Chart */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                    <BarChart3 size={16} className="text-indigo-600" />
                    Subject Performance
                  </h4>
                  <div className="h-64 bg-white border border-slate-200 rounded-lg p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={studentPerformance.subjects.map(s => ({ name: s.subject_name, Score: s.avg_score }))}>
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} />
                        <Tooltip cursor={{ fill: 'rgba(79, 70, 229, 0.05)' }} />
                        <Bar dataKey="Score" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Weak Modules */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                    <TrendingDown size={16} className="text-amber-600" />
                    Areas Needing Attention
                  </h4>
                  {studentPerformance.subjects.flatMap(s => s.weak_modules).length === 0 ? (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm font-medium flex items-center gap-2">
                      <UserCheck size={16} /> Excellent performance across all topics!
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {studentPerformance.subjects.flatMap(s => s.weak_modules).map((weak) => (
                        <div
                          key={weak.module_id}
                          className="p-4 border border-red-100 bg-red-50 rounded-lg flex justify-between items-start gap-3"
                        >
                          <div>
                            <p className="font-medium text-slate-900 text-sm">{weak.module_title}</p>
                            <p className="text-xs text-slate-600 mt-1 capitalize">Difficulty: {weak.difficulty}</p>
                          </div>
                          <span className="text-sm font-bold text-red-600 flex-shrink-0">
                            {weak.score}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assign Revision Form */}
                <div className="border-t border-slate-200 pt-6 space-y-4">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                    <BookOpen size={16} className="text-indigo-600" />
                    Assign Revision Task
                  </h4>

                  <form onSubmit={handleAssignRevision} className="space-y-4">
                    {assignSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg flex items-start gap-2">
                        <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
                        <span>{assignSuccess}</span>
                      </div>
                    )}
                    {assignError && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-start gap-2">
                        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                        <span>{assignError}</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">Select Module</label>
                      <select
                        value={selectedModuleId}
                        onChange={(e) => setSelectedModuleId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                      >
                        <option value="" disabled>-- Select a Module --</option>
                        {studentPerformance.subjects.flatMap(s => s.modules).map((mod) => (
                          <option key={mod.module_id} value={mod.module_id}>
                            {mod.module_title} ({mod.score !== null ? `${mod.score}%` : 'Not started'})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">Instructions</label>
                      <textarea
                        rows={3}
                        placeholder="e.g. Focus on linear systems and practice the formulas..."
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 text-sm resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={assigning || !selectedModuleId}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {assigning ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send size={14} /> Assign Task
                        </>
                      )}
                    </button>
                  </form>
                </div>

              </div>
            )
          )}
        </Drawer>

      </div>
    </div>
  )
}
