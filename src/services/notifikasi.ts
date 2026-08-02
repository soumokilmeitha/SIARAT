import { supabase } from '@/config/supabase'
import { Notifikasi } from '@/types'

export const notifikasiService = {
  async getNotifikasi(userId: string) {
    const { data, error } = await supabase
      .from('notifikasi')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) throw error
    return data as Notifikasi[]
  },

  async getUnreadCount(userId: string) {
    const { count, error } = await supabase
      .from('notifikasi')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false)
    if (error) throw error
    return count || 0
  },

  async markAsRead(id: string) {
    const { error } = await supabase
      .from('notifikasi')
      .update({ is_read: true })
      .eq('id', id)
    if (error) throw error
  },

  async markAllAsRead(userId: string) {
    const { error } = await supabase
      .from('notifikasi')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)
    if (error) throw error
  },

  subscribeRealtime(userId: string, callback: (notif: Notifikasi) => void) {
    return supabase
      .channel('notifikasi-channel')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifikasi',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          callback(payload.new as Notifikasi)
        }
      )
      .subscribe()
  },
}
