import { supabase } from '@/config/supabase'
import { STATUS_TINDAK_LANJUT } from '@/config/constants'

export const masterDataService = {
  // Unit Kerja
  async getUnitKerja() {
    const { data, error } = await supabase
      .from('unit_kerja')
      .select('*')
      .order('nama', { ascending: true })
    if (error) throw error
    return data
  },

  async createUnitKerja(data: { nama: string; kode: string; deskripsi?: string }) {
    const { error } = await supabase.from('unit_kerja').insert(data)
    if (error) throw error
  },

  async updateUnitKerja(id: string, data: { nama?: string; kode?: string; deskripsi?: string }) {
    const { error } = await supabase.from('unit_kerja').update(data).eq('id', id)
    if (error) throw error
  },

  async deleteUnitKerja(id: string) {
    const { error } = await supabase.from('unit_kerja').delete().eq('id', id)
    if (error) throw error
  },

  // Jabatan
  async getJabatan() {
    const { data, error } = await supabase
      .from('jabatan')
      .select('*')
      .order('nama', { ascending: true })
    if (error) throw error
    return data
  },

  async createJabatan(data: { nama: string; deskripsi?: string }) {
    const { error } = await supabase.from('jabatan').insert(data)
    if (error) throw error
  },

  async updateJabatan(id: string, data: { nama?: string; deskripsi?: string }) {
    const { error } = await supabase.from('jabatan').update(data).eq('id', id)
    if (error) throw error
  },

  async deleteJabatan(id: string) {
    const { error } = await supabase.from('jabatan').delete().eq('id', id)
    if (error) throw error
  },

  // Kategori Rapat
  async getKategoriRapat() {
    const { data, error } = await supabase
      .from('kategori_rapat')
      .select('*')
      .order('nama', { ascending: true })
    if (error) throw error
    return data
  },

  async createKategoriRapat(data: { nama: string; warna: string; deskripsi?: string }) {
    const { error } = await supabase.from('kategori_rapat').insert(data)
    if (error) throw error
  },

  async updateKategoriRapat(id: string, data: { nama?: string; warna?: string; deskripsi?: string }) {
    const { error } = await supabase.from('kategori_rapat').update(data).eq('id', id)
    if (error) throw error
  },

  async deleteKategoriRapat(id: string) {
    const { error } = await supabase.from('kategori_rapat').delete().eq('id', id)
    if (error) throw error
  },

  // Prioritas
  async getPrioritas() {
    const { data, error } = await supabase
      .from('prioritas')
      .select('*')
      .order('urutan', { ascending: true })
    if (error) throw error
    return data
  },

  // Status
  async getStatus() {
    const { data, error } = await supabase
      .from('status')
      .select('*')
      .order('urutan', { ascending: true })
    if (error) throw error
    return data
  },

  // Dashboard
  async getDashboardStats() {
    async function getCount(query: any) {
      const { count, error } = await query
      if (error) throw error
      return count || 0
    }

    const { data: excludedStatuses } = await supabase
      .from('status')
      .select('id')
      .in('nama', [STATUS_TINDAK_LANJUT.SELESAI, STATUS_TINDAK_LANJUT.DIBATALKAN])
    const excludedIds = (excludedStatuses || []).map((s: any) => s.id)

    const [totalRapat, totalTL, belumMulai, berjalan, selesai, terlambat] = await Promise.all([
      getCount(supabase.from('rapat').select('*', { count: 'exact', head: true })),
      getCount(supabase.from('tindak_lanjut').select('*', { count: 'exact', head: true })),
      getCount(
        supabase.from('tindak_lanjut').select('*, status:status_id!inner(nama)', { count: 'exact', head: true })
          .eq('status.nama', STATUS_TINDAK_LANJUT.BELUM_MULAI)
      ),
      getCount(
        supabase.from('tindak_lanjut').select('*, status:status_id!inner(nama)', { count: 'exact', head: true })
          .eq('status.nama', STATUS_TINDAK_LANJUT.BERJALAN)
      ),
      getCount(
        supabase.from('tindak_lanjut').select('*, status:status_id!inner(nama)', { count: 'exact', head: true })
          .eq('status.nama', STATUS_TINDAK_LANJUT.SELESAI)
      ),
      getCount(
        supabase.from('tindak_lanjut').select('*', { count: 'exact', head: true })
          .lt('deadline', new Date().toISOString().split('T')[0])
          .not('status_id', 'in', excludedIds.length > 0 ? excludedIds : [''])
      ),
    ])

    return {
      total_rapat: totalRapat,
      total_tindak_lanjut: totalTL,
      belum_mulai: belumMulai,
      berjalan: berjalan,
      selesai: selesai,
      terlambat: terlambat,
    }
  },
}
