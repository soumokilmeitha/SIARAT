import { useState } from 'react'
import { Bell } from 'lucide-react'
import { useNotificationStore } from '@/stores/notificationStore'
import { useAuthStore } from '@/stores/authStore'
import { useMarkAsRead, useMarkAllAsRead } from '@/hooks/queries/useNotifikasi'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const { notifications, unreadCount } = useNotificationStore()
  const markAsRead = useMarkAsRead()
  const markAllAsRead = useMarkAllAsRead()

  const handleMarkAsRead = (id: string) => {
    markAsRead.mutate(id)
  }

  const handleMarkAllAsRead = () => {
    const userId = useAuthStore.getState().user?.id
    if (userId) markAllAsRead.mutate(userId)
  }

  return (
    <div className="relative">
      <button
        className="relative rounded-full p-2 hover:bg-accent transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifikasi"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border bg-card shadow-lg">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <p className="text-sm font-semibold">Notifikasi</p>
              {unreadCount > 0 && (
                <button
                  className="text-xs text-primary hover:underline"
                  onClick={handleMarkAllAsRead}
                >
                  Tandai semua dibaca
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-auto">
              {notifications.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">
                  Tidak ada notifikasi
                </p>
              ) : (
                notifications.slice(0, 10).map((notif) => (
                  <button
                    key={notif.id}
                    className={cn(
                      'w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors border-b last:border-b-0',
                      !notif.is_read && 'bg-muted/30'
                    )}
                    onClick={() => handleMarkAsRead(notif.id)}
                  >
                    <p className="text-sm font-medium">{notif.judul}</p>
                    <p className="text-xs text-muted-foreground mt-1">{notif.pesan}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(notif.created_at, 'full')}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
