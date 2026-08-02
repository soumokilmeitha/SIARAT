import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

const originalFetch = globalThis.fetch
const customFetch: typeof fetch = async (input, init) => {
  const response = await originalFetch(input, init)
  if (response.status === 401) {
    try {
      const { useAuthStore } = await import('@/stores/authStore')
      useAuthStore.getState().reset()
      window.location.href = '/login'
    } catch {
      // silent fallback
    }
  }
  return response
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    fetch: customFetch,
  },
})
