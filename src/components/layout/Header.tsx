import { Menu, Moon, Sun, LogOut, User, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSidebarStore } from '@/stores/sidebarStore'
import { useThemeStore } from '@/stores/themeStore'
import { useAuthStore } from '@/stores/authStore'
import { GlobalSearch } from '@/components/shared/GlobalSearch'
import { NotificationBell } from '@/components/shared/NotificationBell'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { authService } from '@/services/auth'
import { ROUTES } from '@/config/routes'
import { useState } from 'react'

export function Header() {
  const { toggle } = useSidebarStore()
  const { isDark, toggle: toggleTheme } = useThemeStore()
  const user = useAuthStore((state) => state.user)
  const reset = useAuthStore((state) => state.reset)
  const navigate = useNavigate()
  const [showProfile, setShowProfile] = useState(false)

  const handleLogout = async () => {
    await authService.logout()
    reset()
    navigate(ROUTES.LOGIN)
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60 px-4 shadow-sm relative">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle sidebar" className="hover:bg-accent/80">
        <Menu className="h-5 w-5" />
      </Button>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />

        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={isDark ? 'Mode terang' : 'Mode gelap'} className="hover:bg-accent/80">
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <div className="relative">
          <button
            className="flex items-center gap-2 rounded-full p-0.5 hover:bg-accent/80 transition-colors ring-1 ring-border"
            onClick={() => setShowProfile(!showProfile)}
            aria-label="Profil pengguna"
          >
            <UserAvatar name={user?.nama || 'User'} avatarUrl={user?.avatar_url} size="sm" />
          </button>

          {showProfile && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)} />
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border bg-card/95 backdrop-blur-xl shadow-xl">
                <div className="border-b px-4 py-3">
                  <p className="text-sm font-semibold">{user?.nama}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <div className="p-1.5">
                  <button
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent/80 transition-colors"
                    onClick={() => { navigate(ROUTES.PROFILE); setShowProfile(false) }}
                  >
                    <User className="h-4 w-4 text-muted-foreground" />
                    Profile
                  </button>
                  <button
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent/80 transition-colors"
                    onClick={() => { navigate(ROUTES.PENGATURAN); setShowProfile(false) }}
                  >
                    <Settings className="h-4 w-4 text-muted-foreground" />
                    Pengaturan
                  </button>
                  <div className="my-1.5 h-px bg-border" />
                  <button
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
