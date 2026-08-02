import { supabase } from '@/config/supabase'
import { TindakLanjut, TimelineAktivitas, Komentar, LampiranTindakLanjut } from '@/types'

export const tindakLanjutService = {
  async getAll(params?: {
    search?: string
    status_id?: string
    pic_id?: string
    unit_kerja_id?: string
    prioritas_id?: string
    deadline_from?: string
    deadline_to?: string
    page?: number
    limit?: number
  }) {
    let query = supabase
      .from('tindak_lanjut')
      .select(
        '*, keputusan:keputusan_id(*, rapat:rapat_id(*)), pic:pic_id(*), unit:unit_kerja_id(*), prioritas:prioritas_id(*), status:status_id(*)',
        { count: 'exact' }
      )

    if (params?.search) {
      query = query.or(`judul.ilike.%${params.search}%`)
    }
    if (params?.status_id) {
      query = query.eq('status_id', params.status_id)
    }
    if (params?.pic_id) {
      query = query.eq('pic_id', params.pic_id)
    }
    if (params?.unit_kerja_id) {
      query = query.eq('unit_kerja_id', params.unit_kerja_id)
    }
    if (params?.prioritas_id) {
      query = query.eq('prioritas_id', params.prioritas_id)
    }
    if (params?.deadline_from) {
      query = query.gte('deadline', params.deadline_from)
    }
    if (params?.deadline_to) {
      query = query.lte('deadline', params.deadline_to)
    }

    const page = params?.page || 1
    const limit = params?.limit || 10
    const from = (page - 1) * limit
    const to = from + limit - 1

    query = query.order('created_at', { ascending: false })
    query = query.range(from, to)

    const { data, error, count } = await query
    if (error) throw error
    return { data: data as TindakLanjut[], count: count || 0 }
  },

  async getByKeputusan(keputusanId: string) {
    const { data, error } = await supabase
      .from('tindak_lanjut')
      .select('*, pic:pic_id(*), unit:unit_kerja_id(*), prioritas:prioritas_id(*), status:status_id(*)')
      .eq('keputusan_id', keputusanId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as TindakLanjut[]
  },

  async getById(id: string): Promise<TindakLanjut> {
    const { data, error } = await supabase
      .from('tindak_lanjut')
      .select('*, keputusan:keputusan_id(*, rapat:rapat_id(*)), pic:pic_id(*), unit:unit_kerja_id(*), prioritas:prioritas_id(*), status:status_id(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as TindakLanjut
  },

  async create(data: Partial<TindakLanjut>) {
    const { data: result, error } = await supabase
      .from('tindak_lanjut')
      .insert(data)
      .select()
      .single()
    if (error) throw error
    return result as TindakLanjut
  },

  async update(id: string, data: Partial<TindakLanjut>) {
    const { data: result, error } = await supabase
      .from('tindak_lanjut')
      .update(data)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return result as TindakLanjut
  },

  async delete(id: string) {
    const { error } = await supabase.from('tindak_lanjut').delete().eq('id', id)
    if (error) throw error
  },

  // Timeline
  async getTimeline(tindakLanjutId: string) {
    const { data, error } = await supabase
      .from('timeline_aktivitas')
      .select('*, user:user_id(*)')
      .eq('tindak_lanjut_id', tindakLanjutId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as TimelineAktivitas[]
  },

  async getGlobalTimeline(limit = 20) {
    const { data, error } = await supabase
      .from('timeline_aktivitas')
      .select('*, user:user_id(*), tindak_lanjut:tindak_lanjut_id(*)')
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return data as TimelineAktivitas[]
  },

  // Komentar
  async getKomentar(tindakLanjutId: string) {
    const { data, error } = await supabase
      .from('komentar')
      .select('*, user:user_id(*)')
      .eq('tindak_lanjut_id', tindakLanjutId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data as Komentar[]
  },

  async createKomentar(data: Partial<Komentar>) {
    const { data: result, error } = await supabase
      .from('komentar')
      .insert(data)
      .select('*, user:user_id(*)')
      .single()
    if (error) throw error
    return result as Komentar
  },

  // Lampiran
  async getLampiran(tindakLanjutId: string) {
    const { data, error } = await supabase
      .from('lampiran_tindak_lanjut')
      .select('*')
      .eq('tindak_lanjut_id', tindakLanjutId)
    if (error) throw error
    return data as LampiranTindakLanjut[]
  },

  async getMyTugas(userId: string) {
    const { data, error } = await supabase
      .from('tindak_lanjut')
      .select('*, keputusan:keputusan_id(*, rapat:rapat_id(*)), prioritas:prioritas_id(*), status:status_id(*)')
      .eq('pic_id', userId)
      .order('deadline', { ascending: true })
    if (error) throw error
    return data as TindakLanjut[]
  },

  async searchLampiranTL(searchQuery?: string): Promise<any[]> {
    let query = supabase
      .from('lampiran_tindak_lanjut')
      .select('*, tindak_lanjut:tindak_lanjut_id(judul)')
      .order('created_at', { ascending: false })
      .limit(20)
    if (searchQuery) {
      query = query.ilike('nama_file', `%${searchQuery}%`)
    }
    const { data } = await query
    return data || []
  },

  async getFilteredLaporan(params: {
    filterType: string
    bulan: number
    tahun: number
    unitId: string
    picId: string
    statusId: string
  }): Promise<any[]> {
    let query = supabase
      .from('tindak_lanjut')
      .select('*, pic:pic_id(*), status:status_id(*)')

    if (params.filterType === 'bulanan') {
      const startDate = `${params.tahun}-${String(params.bulan).padStart(2, '0')}-01`
      const endDate = new Date(params.tahun, params.bulan, 0).toISOString().split('T')[0]
      query = query.gte('created_at', startDate).lte('created_at', endDate + 'T23:59:59')
    } else if (params.filterType === 'tahunan') {
      const startDate = `${params.tahun}-01-01`
      const endDate = `${params.tahun}-12-31`
      query = query.gte('created_at', startDate).lte('created_at', endDate + 'T23:59:59')
    }

    if (params.unitId) query = query.eq('unit_kerja_id', params.unitId)
    if (params.picId) query = query.eq('pic_id', params.picId)
    if (params.statusId) query = query.eq('status_id', params.statusId)

    query = query.limit(5000)

    const { data, error } = await query
    if (error) throw error
    return data || []
  },
}
