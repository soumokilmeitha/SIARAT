import { create } from 'zustand'
import { Profile } from '@/types'

interface AuthState {
  user: Profile | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: Profile | null) => void
  setIsAuthenticated: (value: boolean) => void
  setIsLoading: (value: boolean) => void
  hasRole: (roles: string[]) => boolean
  reset: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setIsAuthenticated: (value) => set({ isAuthenticated: value }),
  setIsLoading: (value) => set({ isLoading: value }),
  hasRole: (roles) => {
    const user = get().user
    if (!user) return false
    return roles.includes(user.role)
  },
  reset: () => set({ user: null, isAuthenticated: false, isLoading: false }),
}))
