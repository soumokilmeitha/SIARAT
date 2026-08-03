import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/config/supabase'
import { STATUS_TINDAK_LANJUT, PRIORITAS } from '@/config/constants'

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { count: totalRapat } = await supabase
        .from('rapat').select('*', { count: 'exact', head: true })

      const { count: totalTL } = await supabase
        .from('tindak_lanjut').select('*', { count: 'exact', head: true })

      const { data: statusData } = await supabase
        .from('tindak_lanjut')
        .select('status:status_id(nama)')

      const statusCounts: Record<string, number> = {}
      if (statusData) {
        for (const item of statusData) {
          const statusArr = item.status as unknown as { nama: string }[]
          const nama = statusArr?.[0]?.nama || 'Unknown'
          statusCounts[nama] = (statusCounts[nama] || 0) + 1
        }
      }

      const today = new Date().toISOString().split('T')[0]
      const { count: terlambat } = await supabase
        .from('tindak_lanjut')
        .select('*, status:status_id!inner(nama)', { count: 'exact', head: true })
        .lt('deadline', today)
        .in('status.nama', [STATUS_TINDAK_LANJUT.BELUM_MULAI, STATUS_TINDAK_LANJUT.BERJALAN, STATUS_TINDAK_LANJUT.PENDING, STATUS_TINDAK_LANJUT.REVISI])

      const now = new Date()
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
      const { count: rapatBulanIni } = await supabase
        .from('rapat')
        .select('*', { count: 'exact', head: true })
        .gte('tanggal', firstDay)
        .lte('tanggal', lastDay)

      const { count: totalRekomendasi } = await supabase
        .from('keputusan_rapat')
        .select('*', { count: 'exact', head: true })

      const [{ data: keputusanIds }, { data: tlKeputusan }] = await Promise.all([
        supabase.from('keputusan_rapat').select('id'),
        supabase.from('tindak_lanjut').select('keputusan_id'),
      ])
      const keputusanSet = new Set((keputusanIds || []).map((k) => k.id))
      const actedSet = new Set((tlKeputusan || []).map((t) => t.keputusan_id))
      let belumDitindaklanjuti = 0
      keputusanSet.forEach((id) => {
        if (!actedSet.has(id)) belumDitindaklanjuti++
      })

      return {
        total_rapat: totalRapat || 0,
        total_tindak_lanjut: totalTL || 0,
        status_counts: statusCounts,
        terlambat: terlambat || 0,
        rapat_bulan_ini: rapatBulanIni || 0,
        rekomendasi: totalRekomendasi || 0,
        belum_ditindaklanjuti: belumDitindaklanjuti,
      }
    },
    refetchInterval: 30000,
  })
}

export function useDashboardProgressUnit() {
  return useQuery({
    queryKey: ['dashboard', 'progress-unit'],
    queryFn: async () => {
      const { data: tlList } = await supabase
        .from('tindak_lanjut')
        .select('progress, unit_kerja_id')

      if (!tlList || tlList.length === 0) return []

      const { data: units } = await supabase.from('unit_kerja').select('id, nama')
      const unitMap = new Map((units || []).map((u: any) => [u.id, u.nama]))

      const grouped = new Map<string, { total: number; sum: number; selesai: number }>()
      for (const tl of tlList) {
        if (!tl.unit_kerja_id) continue
        if (!grouped.has(tl.unit_kerja_id)) {
          grouped.set(tl.unit_kerja_id, { total: 0, sum: 0, selesai: 0 })
        }
        const g = grouped.get(tl.unit_kerja_id)!
        g.total++
        g.sum += tl.progress || 0
        if (tl.progress === 100) g.selesai++
      }

      return Array.from(grouped.entries()).map(([id, g]) => ({
        nama: unitMap.get(id) || 'Unknown',
        progress: Math.round(g.sum / g.total),
        total: g.total,
        selesai: g.selesai,
      }))
    },
    refetchInterval: 60000,
  })
}

export function useDashboardProgressPIC() {
  return useQuery({
    queryKey: ['dashboard', 'progress-pic'],
    queryFn: async () => {
      const { data: tlList } = await supabase
        .from('tindak_lanjut')
        .select('progress, pic_id')

      if (!tlList || tlList.length === 0) return []

      const { data: users } = await supabase
        .from('profiles')
        .select('id, nama')
        .in('role', ['pic'])

      const userMap = new Map((users || []).map((u: any) => [u.id, u.nama]))

      const grouped = new Map<string, { total: number; sum: number }>()
      for (const tl of tlList) {
        if (!tl.pic_id) continue
        if (!grouped.has(tl.pic_id)) {
          grouped.set(tl.pic_id, { total: 0, sum: 0 })
        }
        const g = grouped.get(tl.pic_id)!
        g.total++
        g.sum += tl.progress || 0
      }

      return Array.from(grouped.entries())
        .map(([id, g]) => ({
          nama: userMap.get(id) || 'Unknown',
          progress: Math.round(g.sum / g.total),
          total: g.total,
        }))
        .sort((a, b) => b.progress - a.progress)
    },
    refetchInterval: 60000,
  })
}

export function useDashboardProgressBulanan() {
  return useQuery({
    queryKey: ['dashboard', 'progress-bulanan'],
    queryFn: async () => {
      const months = []
      const now = new Date()
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthStr = d.toISOString().slice(0, 7)
        const monthName = d.toLocaleDateString('id-ID', { month: 'short' })

        const startDate = d.toISOString().split('T')[0]
        const endDate = new Date(d.getFullYear(), d.getMonth() + 1, 0)
          .toISOString()
          .split('T')[0]

        const { count: selesai } = await supabase
          .from('tindak_lanjut')
          .select('*, status:status_id!inner(nama)', { count: 'exact', head: true })
          .eq('status.nama', STATUS_TINDAK_LANJUT.SELESAI)
          .gte('updated_at', startDate)
          .lte('updated_at', endDate)

        const { count: total } = await supabase
          .from('tindak_lanjut')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startDate)
          .lte('created_at', endDate)

        months.push({
          bulan: monthName,
          selesai: selesai || 0,
          total: total || 0,
        })
      }
      return months
    },
    refetchInterval: 60000,
  })
}

export function useDashboardTopDeadline() {
  return useQuery({
    queryKey: ['dashboard', 'top-deadline'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tindak_lanjut')
        .select('*, status:status_id!inner(nama), pic:pic_id(nama, email)')
        .in('status.nama', [STATUS_TINDAK_LANJUT.BELUM_MULAI, STATUS_TINDAK_LANJUT.BERJALAN, STATUS_TINDAK_LANJUT.PENDING, STATUS_TINDAK_LANJUT.VERIFIKASI])
        .order('deadline', { ascending: true })
        .limit(10)
      if (error) throw error
      return data || []
    },
    refetchInterval: 30000,
  })
}

export function useDashboardTerlambat() {
  return useQuery({
    queryKey: ['dashboard', 'terlambat'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('tindak_lanjut')
        .select('*, status:status_id!inner(nama), pic:pic_id(nama, email)')
        .lt('deadline', today)
        .in('status.nama', [STATUS_TINDAK_LANJUT.BELUM_MULAI, STATUS_TINDAK_LANJUT.BERJALAN, STATUS_TINDAK_LANJUT.PENDING, STATUS_TINDAK_LANJUT.REVISI])
        .order('deadline', { ascending: true })
        .limit(10)
      if (error) throw error
      return data || []
    },
    refetchInterval: 30000,
  })
}

export function useAktivitasTerbaru() {
  return useQuery({
    queryKey: ['dashboard', 'aktivitas-terbaru'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('timeline_aktivitas')
        .select('*, user:user_id(nama, avatar_url)')
        .order('created_at', { ascending: false })
        .limit(10)
      if (error) throw error
      return data || []
    },
    refetchInterval: 15000,
  })
}