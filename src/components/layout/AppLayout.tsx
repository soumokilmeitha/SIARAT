import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useSidebarStore } from '@/stores/sidebarStore'
import { SkipToContent } from '@/components/shared/SkipToContent'
import { cn } from '@/lib/utils'

export function AppLayout() {
  const { isCollapsed } = useSidebarStore()

  return (
    <div className="flex h-screen overflow-hidden">
      <SkipToContent />
      <Sidebar />
      <main
        id="main-content"
        className={cn(
          'flex-1 overflow-auto transition-all duration-300',
          isCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <Header />
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
