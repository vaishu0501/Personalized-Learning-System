import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user:  null,
      token: null,

      login: (token, user) => set({ token, user }),

      logout: () => {
        set({ token: null, user: null })
        window.location.href = '/login'
      },

      isAuthenticated: () => !!get().token,

      role: () => get().user?.role ?? null,
    }),
    { name: 'pls-auth' }
  )
)

export default useAuthStore