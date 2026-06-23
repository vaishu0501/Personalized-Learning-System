import { create } from 'zustand'
import api from '../api/client'

const useDashboardStore = create((set) => ({
  stats:          null,
  subjectSummary: [],
  modules:        [],
  recentActivity: [],
  loading:        false,
  error:          null,

  fetchDashboard: async () => {
    set({ loading: true, error: null })
    try {
      const [dashRes, modRes, progRes] = await Promise.all([
        api.get('/api/student/dashboard'),
        api.get('/api/student/modules'),
        api.get('/api/student/progress'),
      ])

      const mods = modRes.data.modules ?? []
      const modulesMap = mods.reduce((acc, curr) => {
        acc[curr.id] = curr.title
        return acc
      }, {})

      const progressRecords = progRes.data.progress ?? []
      const recentActivity = progressRecords
        .sort((a, b) => new Date(b.attempted_at) - new Date(a.attempted_at))
        .slice(0, 5)
        .map(rec => ({
          id: rec.id,
          moduleName: modulesMap[rec.module_id] || "Unknown Module",
          score: rec.score_percent,
          status: rec.status,
          date: new Date(rec.attempted_at).toLocaleDateString()
        }))

      set({
        stats:          dashRes.data,
        subjectSummary: dashRes.data.subject_summary ?? [],
        modules:        mods,
        recentActivity,
        loading:        false,
      })
    } catch (e) {
      set({ error: e.response?.data?.error ?? 'Failed to load', loading: false })
    }
  },
}))

export default useDashboardStore