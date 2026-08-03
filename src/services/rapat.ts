import { supabase } from '@/config/supabase'
import { Rapat, AgendaRapat, KeputusanRapat, PesertaRapat, LampiranRapat } from '@/types'

export interface PesertaInput {
  profile_id?: string | null
  nama?: string
  jabatan?: string | null
}

function normalizeRapat(row: any): Rapat {
  return {
    ...row,
    pimpinan_list: (row.pimpinan_list || []).map((x: any) => x.profile),
    anggota_list: (row.anggota_list || []).map((x: any) => x.profile),
    opd_list: (row.opd_list || []).map((x: any) => x.unit_kerja),
  }
}

async function replacePejabat(
  rapatId: string,
  pimpinanIds?: string[],
  anggotaIds?: string[],
  opdIds?: string[]
) {
  if (pimpinanIds) {
    const { error: delErr } = await supabase.from('rapat_pimpinan').delete().eq('rapat_id', rapatId)
    if (delErr) throw delErr
    if (pimpinanIds.length > 0) {
      const { error } = await supabase
        .from('rapat_pimpinan')
        .insert(pimpinanIds.map((profile_id) => ({ rapat_id: rapatId, profile_id })))
      if (error) throw error
    }
  }
  if (anggotaIds) {
    const { error: delErr } = await supabase.from('rapat_anggota').delete().eq('rapat_id', rapatId)
    if (delErr) throw delErr
    if (anggotaIds.length > 0) {
      const { error } = await supabase
        .from('rapat_anggota')
        .insert(anggotaIds.map((profile_id) => ({ rapat_id: rapatId, profile_id })))
      if (error) throw error
    }
  }
  if (opdIds) {
    const { error: delErr } = await supabase.from('rapat_opd').delete().eq('rapat_id', rapatId)
    if (delErr) throw delErr
    if (opdIds.length > 0) {
      const { error } = await supabase
        .from('rapat_opd')
        .insert(opdIds.map((unit_kerja_id) => ({ rapat_id: rapatId, unit_kerja_id })))
      if (error) throw error
    }
  }
}

const RAPAT_SELECT = '*, kategori:kategori_id(*), pimpinan_list:rapat_pimpinan(profile:profile_id(*)), anggota_list:rapat_anggota(profile:profile_id(*)), opd_list:rapat_opd(unit_kerja:unit_kerja_id(*))'

export const rapatService = {
  async getAll(params?: {
    search?: string
    status?: string
    kategori_id?: string
    kategori?: string
    tanggal_from?: string
    tanggal_to?: string
    page?: number
    limit?: number
    sort_by?: string
    sort_order?: 'asc' | 'desc'
  }) {
    let query = supabase
      .from('rapat')
      .select(RAPAT_SELECT, { count: 'exact' })

    if (params?.search) {
      query = query.or(`judul.ilike.%${params.search}%,nomor_rapat.ilike.%${params.search}%`)
    }
    if (params?.status) {
      query = query.eq('status', params.status)
    }
    if (params?.kategori_id) {
      query = query.eq('kategori_id', params.kategori_id)
    }
    if (params?.kategori) {
      query = query.eq('kategori.nama', params.kategori)
    }
    if (params?.tanggal_from) {
      query = query.gte('tanggal', params.tanggal_from)
    }
    if (params?.tanggal_to) {
      query = query.lte('tanggal', params.tanggal_to)
    }

    const page = params?.page || 1
    const limit = params?.limit || 10
    const from = (page - 1) * limit
    const to = from + limit - 1

    const sortBy = params?.sort_by || 'tanggal'
    const sortOrder = params?.sort_order || 'desc'

    query = query.order(sortBy, { ascending: sortOrder === 'asc' })
    query = query.range(from, to)

    const { data, error, count } = await query
    if (error) throw error
    return { data: (data || []).map(normalizeRapat), count: count || 0 }
  },

  async getById(id: string): Promise<Rapat> {
    const { data, error } = await supabase
      .from('rapat')
      .select(RAPAT_SELECT)
      .eq('id', id)
      .single()
    if (error) throw error
    return normalizeRapat(data)
  },

  async create(data: Partial<Rapat> & { peserta?: PesertaInput[]; pimpinan_ids?: string[]; anggota_ids?: string[]; opd_ids?: string[] }) {
    const { peserta, pimpinan_ids, anggota_ids, opd_ids, ...rapatData } = data
    const { data: rapat, error } = await supabase
      .from('rapat')
      .insert(rapatData)
      .select()
      .single()
    if (error) throw error

    await replacePejabat(rapat.id, pimpinan_ids, anggota_ids, opd_ids)

    if (peserta && peserta.length > 0) {
      const pesertaInsert = peserta.map((p) => ({
        rapat_id: rapat.id,
        profile_id: p.profile_id || null,
        nama: p.nama || null,
        jabatan: p.jabatan || null,
      }))
      const { error: pesertaError } = await supabase
        .from('peserta_rapat')
        .insert(pesertaInsert)
      if (pesertaError) throw pesertaError
    }

    return rapat as Rapat
  },

  async update(id: string, data: Partial<Rapat> & { peserta?: PesertaInput[]; pimpinan_ids?: string[]; anggota_ids?: string[]; opd_ids?: string[] }) {
    const { peserta, pimpinan_ids, anggota_ids, opd_ids, ...rapatData } = data
    const { data: rapat, error } = await supabase
      .from('rapat')
      .update(rapatData)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error

    await replacePejabat(id, pimpinan_ids, anggota_ids, opd_ids)

    if (peserta) {
      const { error: deletePesertaError } = await supabase.from('peserta_rapat').delete().eq('rapat_id', id)
      if (deletePesertaError) throw deletePesertaError
      if (peserta.length > 0) {
        const pesertaInsert = peserta.map((p) => ({
          rapat_id: id,
          profile_id: p.profile_id || null,
          nama: p.nama || null,
          jabatan: p.jabatan || null,
        }))
        const { error: pesertaError } = await supabase
          .from('peserta_rapat')
          .insert(pesertaInsert)
        if (pesertaError) throw pesertaError
      }
    }

    return rapat as Rapat
  },

  async delete(id: string) {
    const { error } = await supabase.from('rapat').delete().eq('id', id)
    if (error) throw error
  },

  // Agenda
  async getAgenda(rapatId: string): Promise<AgendaRapat[]> {
    const { data, error } = await supabase
      .from('agenda_rapat')
      .select('*')
      .eq('rapat_id', rapatId)
      .order('urutan', { ascending: true })
    if (error) throw error
    return data as AgendaRapat[]
  },

  async createAgenda(data: Partial<AgendaRapat>) {
    const { error } = await supabase.from('agenda_rapat').insert(data)
    if (error) throw error
  },

  async updateAgenda(id: string, data: Partial<AgendaRapat>) {
    const { error } = await supabase.from('agenda_rapat').update(data).eq('id', id)
    if (error) throw error
  },

  async deleteAgenda(id: string) {
    const { error } = await supabase.from('agenda_rapat').delete().eq('id', id)
    if (error) throw error
  },

  // Keputusan
  async getKeputusan(rapatId: string): Promise<KeputusanRapat[]> {
    const { data, error } = await supabase
      .from('keputusan_rapat')
      .select('*')
      .eq('rapat_id', rapatId)
      .order('nomor_urut', { ascending: true })
    if (error) throw error
    return data as KeputusanRapat[]
  },

  async createKeputusan(data: Partial<KeputusanRapat>) {
    const { error } = await supabase.from('keputusan_rapat').insert(data)
    if (error) throw error
  },

  async updateKeputusan(id: string, data: Partial<KeputusanRapat>) {
    const { error } = await supabase.from('keputusan_rapat').update(data).eq('id', id)
    if (error) throw error
  },

  async deleteKeputusan(id: string) {
    const { error } = await supabase.from('keputusan_rapat').delete().eq('id', id)
    if (error) throw error
  },

  // Peserta
  async getPeserta(rapatId: string): Promise<PesertaRapat[]> {
    const { data, error } = await supabase
      .from('peserta_rapat')
      .select('*, profile:profile_id(*)')
      .eq('rapat_id', rapatId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data as PesertaRapat[]
  },

  // Lampiran
  async getLampiran(rapatId: string): Promise<LampiranRapat[]> {
    const { data, error } = await supabase
      .from('lampiran_rapat')
      .select('*')
      .eq('rapat_id', rapatId)
    if (error) throw error
    return data as LampiranRapat[]
  },

  async searchLampiran(searchQuery?: string): Promise<any[]> {
    let query = supabase
      .from('lampiran_rapat')
      .select('*, rapat:rapat_id(judul)')
      .order('created_at', { ascending: false })
      .limit(20)
    if (searchQuery) {
      query = query.ilike('nama_file', `%${searchQuery}%`)
    }
    const { data } = await query
    return data || []
  },
}
