import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notifikasiService } from '@/services/notifikasi'

export function useNotifikasi(userId: string) {
  return useQuery({
    queryKey: ['notifikasi', userId],
    queryFn: () => notifikasiService.getNotifikasi(userId),
    enabled: !!userId,
    refetchInterval: 30000,
  })
}

export function useUnreadCount(userId: string) {
  return useQuery({
    queryKey: ['notifikasi', 'unread', userId],
    queryFn: () => notifikasiService.getUnreadCount(userId),
    enabled: !!userId,
    refetchInterval: 15000,
  })
}

export function useMarkAsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notifikasiService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifikasi'] })
    },
  })
}

export function useMarkAllAsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => notifikasiService.markAllAsRead(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifikasi'] })
    },
  })
}
