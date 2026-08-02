import { create } from 'zustand'

interface ThemeState {
  isDark: boolean
  toggle: () => void
  setDark: (value: boolean) => void
}

const getInitialTheme = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('theme') === 'dark'
  }
  return false
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: getInitialTheme(),
  toggle: () =>
    set((state) => {
      const newDark = !state.isDark
      document.documentElement.classList.toggle('dark', newDark)
      localStorage.setItem('theme', newDark ? 'dark' : 'light')
      return { isDark: newDark }
    }),
  setDark: (value) => {
    document.documentElement.classList.toggle('dark', value)
    localStorage.setItem('theme', value ? 'dark' : 'light')
    set({ isDark: value })
  },
}))
