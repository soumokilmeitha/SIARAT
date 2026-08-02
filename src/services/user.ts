import { supabase } from '@/config/supabase'
import { Profile } from '@/types'

export const userService = {
  async getAll(params?: {
    search?: string
    role?: string
    unit_kerja_id?: string
    page?: number
    limit?: number
  }) {
    let query = supabase
      .from('profiles')
      .select('*, unit_kerja:unit_kerja_id(*), jabatan:jabatan_id(*)', { count: 'exact' })

    if (params?.search) {
      query = query.or(`nama.ilike.%${params.search}%,email.ilike.%${params.search}%`)
    }
    if (params?.role) {
      query = query.eq('role', params.role)
    }
    if (params?.unit_kerja_id) {
      query = query.eq('unit_kerja_id', params.unit_kerja_id)
    }

    const page = params?.page || 1
    const limit = params?.limit || 10
    const from = (page - 1) * limit
    const to = from + limit - 1

    query = query.order('created_at', { ascending: false })
    query = query.range(from, to)

    const { data, error, count } = await query
    if (error) throw error
    return { data: data as Profile[], count: count || 0 }
  },

  async getById(id: string): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*, unit_kerja:unit_kerja_id(*), jabatan:jabatan_id(*)')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as Profile
  },

  async create(data: {
    email: string
    password: string
    nama: string
    nip?: string
    role: string
    unit_kerja_id?: string
    jabatan_id?: string
  }) {
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    })
    if (authError) throw authError

    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      email: data.email,
      nama: data.nama,
      nip: data.nip,
      role: data.role,
      unit_kerja_id: data.unit_kerja_id,
      jabatan_id: data.jabatan_id,
    })
    if (profileError) throw profileError

    return authData.user
  },

  async update(id: string, data: Partial<Profile>) {
    const { error } = await supabase.from('profiles').update(data).eq('id', id)
    if (error) throw error
  },

  async toggleActive(id: string, isActive: boolean) {
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: isActive })
      .eq('id', id)
    if (error) throw error
  },
}
