import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services/auth'
import { ROUTES } from '@/config/routes'

export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setIsAuthenticated, setIsLoading, reset } = useAuthStore()

  useEffect(() => {
    const init = async () => {
      try {
        const currentUser = await authService.getCurrentUser()
        if (currentUser) {
          const profile = await authService.getProfile(currentUser.id)
          setUser(profile)
        } else {
          reset()
        }
      } catch {
        reset()
      } finally {
        setIsLoading(false)
      }
    }

    init()

    const { data: { subscription } } = authService.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        reset()
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [setUser, setIsAuthenticated, setIsLoading, reset])

  return { user, isAuthenticated, isLoading }
}

export function useRequireAuth() {
  const navigate = useNavigate()
  const { isAuthenticated, isLoading } = useAuthStore()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  return { isAuthenticated, isLoading }
}
