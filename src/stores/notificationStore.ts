import { create } from 'zustand'
import { Notifikasi } from '@/types'

interface NotificationState {
  notifications: Notifikasi[]
  unreadCount: number
  setNotifications: (notifications: Notifikasi[]) => void
  addNotification: (notification: Notifikasi) => void
  setUnreadCount: (count: number) => void
  decrementUnread: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  setNotifications: (notifications) => set({ notifications }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    })),
  setUnreadCount: (count) => set({ unreadCount: count }),
  decrementUnread: () =>
    set((state) => ({
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
}))
