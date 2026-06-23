import { create } from 'zustand'
import api from '../api/client'

const useRecommendStore = create((set, get) => ({
  recommendations: [],
  loading: false,

  fetchRecommendations: async () => {
    set({ loading: true })
    try {
      const res = await api.get('/api/recommend/my')
      set({ recommendations: res.data.recommendations ?? [], loading: false })
    } catch {
      set({ loading: false })
    }
  },

  dismiss: async (id) => {
    try {
      await api.patch(`/api/recommend/dismiss/${id}`)
      set({ recommendations: get().recommendations.filter(r => r.id !== id) })
    } catch {}
  },
}))

export default useRecommendStore