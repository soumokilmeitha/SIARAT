import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  ListChecks,
  CheckSquare,
  Calendar,
  Clock,
  FileBarChart,
  Settings,
  BookOpen,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  Shield,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSidebarStore } from '@/stores/sidebarStore'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/config/routes'
import { JENIS_RAPAT } from '@/config/constants'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useState, useEffect } from 'react'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: ROUTES.DASHBOARD, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: ClipboardList, label: 'Rapat', href: ROUTES.RAPAT, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: BookOpen, label: 'Agenda', href: ROUTES.AGENDA, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: FileText, label: 'Notulen', href: ROUTES.NOTULEN, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: CheckSquare, label: 'Tindak Lanjut', href: ROUTES.TINDAK_LANJUT, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: Clock, label: 'Timeline', href: ROUTES.TIMELINE, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: Calendar, label: 'Kalender', href: ROUTES.KALENDER, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: FileText, label: 'Dokumen', href: ROUTES.DOKUMEN, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
  { icon: FileBarChart, label: 'Laporan', href: ROUTES.LAPORAN, roles: ['super_admin', 'admin', 'pimpinan'] },
]

const masterDataItems = [
  { icon: Building2, label: 'Unit Kerja', href: ROUTES.UNIT_KERJA, roles: ['super_admin', 'admin'] },
  { icon: Users, label: 'Jabatan', href: ROUTES.JABATAN, roles: ['super_admin', 'admin'] },
  { icon: Shield, label: 'Prioritas & Status', href: ROUTES.PRIORITAS_STATUS, roles: ['super_admin', 'admin'] },
]

const bottomItems = [
  { icon: Users, label: 'User', href: ROUTES.USER, roles: ['super_admin', 'admin'] },
  { icon: Settings, label: 'Pengaturan', href: ROUTES.PENGATURAN, roles: ['super_admin', 'admin', 'pimpinan', 'pic', 'viewer'] },
]

export function Sidebar() {
  const { isCollapsed, toggleCollapse, setOpen } = useSidebarStore()
  const user = useAuthStore((state) => state.user)
  const isMobile = useMediaQuery('(max-width: 768px)')
  const location = useLocation()
  const [jenisOpen, setJenisOpen] = useState(location.search.includes('jenis='))

  useEffect(() => {
    if (isMobile) {
      setOpen(false)
    }
  }, [location.pathname, isMobile, setOpen])

  useEffect(() => {
    if (location.search.includes('jenis=')) {
      setJenisOpen(true)
    }
  }, [location.search])

  if (isMobile && !useSidebarStore.getState().isOpen) return null

  const sidebarWidth = isCollapsed ? 'w-16' : 'w-64'

  return (
    <>
      {isMobile && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)} />
      )}
      <aside
        role="navigation"
        aria-label="Navigasi utama"
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen flex-col border-r bg-card transition-all duration-300',
          sidebarWidth,
          isMobile && 'shadow-xl'
        )}
        style={{
          backgroundImage: 'linear-gradient(180deg, var(--card) 0%, color-mix(in srgb, var(--primary) 3%, var(--background)) 100%)',
        }}
      >
        {/* Logo */}
        <div className={cn('flex h-14 items-center border-b px-4', isCollapsed && 'justify-center')}
          style={{ background: 'linear-gradient(135deg, var(--primary) 0%, rgba(37,99,235,0.05) 100%)' }}>
          {isCollapsed ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm shadow-sm">
              <Shield className="h-5 w-5 text-white" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-md shadow-primary/25">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight text-primary">SIARAT</p>
                <p className="text-[10px] text-muted-foreground leading-tight">Sistem Informasi Administrasi Rapat</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-2 py-2">
          <nav className="space-y-1">
            {menuItems
              .filter((item) => user && item.roles.includes(user.role))
              .map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-gradient-to-r from-primary/10 to-transparent text-primary font-semibold shadow-sm'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      isCollapsed && 'justify-center px-2'
                    )
                  }
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
          </nav>

          {!isCollapsed && (
            <>
              {(user?.role === 'super_admin' || user?.role === 'admin') && (
                <>
                  <div className="my-3 px-3">
                    <div className="h-px bg-border" />
                  </div>
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Master Data
                  </p>
                  <nav className="space-y-1">
                      {masterDataItems
                      .filter((item) => user && item.roles.includes(user.role))
                      .map((item) => (
                        <NavLink
                          key={item.href}
                          to={item.href}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200',
                              isActive
                                ? 'bg-gradient-to-r from-primary/10 to-transparent text-primary font-semibold shadow-sm'
                                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                            )
                          }
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </NavLink>
                      ))}

                      <div>
                        <button
                          type="button"
                          onClick={() => setJenisOpen((v) => !v)}
                          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200 text-muted-foreground hover:bg-accent hover:text-foreground"
                          aria-expanded={jenisOpen}
                        >
                          <ListChecks className="h-4 w-4 shrink-0" />
                          <span className="flex-1 text-left">Jenis Rapat</span>
                          <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', !jenisOpen && '-rotate-90')} />
                        </button>
                        {jenisOpen && (
                          <nav className="ml-4 mt-1 space-y-1 border-l pl-3">
                            {JENIS_RAPAT.map((jenis) => (
                              <NavLink
                                key={jenis}
                                to={`${ROUTES.RAPAT}?jenis=${encodeURIComponent(jenis)}`}
                                className={({ isActive }) =>
                                  cn(
                                    'block rounded-md px-3 py-1.5 text-sm transition-all duration-200',
                                    isActive
                                      ? 'bg-gradient-to-r from-primary/10 to-transparent text-primary font-semibold'
                                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                                  )
                                }
                              >
                                {jenis}
                              </NavLink>
                            ))}
                          </nav>
                        )}
                      </div>
                  </nav>
                </>
              )}
            </>
          )}
        </ScrollArea>

        {/* Bottom */}
        <div className="border-t px-2 py-2">
          <nav className="space-y-1">
            {bottomItems
              .filter((item) => user && item.roles.includes(user.role))
              .map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-gradient-to-r from-primary/10 to-transparent text-primary font-semibold shadow-sm'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      isCollapsed && 'justify-center px-2'
                    )
                  }
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
          </nav>
        </div>

        {/* Collapse button (desktop only) */}
        {!isMobile && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute -right-3 top-14 h-6 w-6 rounded-full border bg-background shadow-sm"
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </Button>
        )}
      </aside>
    </>
  )
}
