import { supabase } from '@/config/supabase'
import { FILE_TYPES_ALLOWED, MAX_FILE_SIZE } from '@/config/constants'

export const uploadService = {
  async uploadFile(file: File, bucket: string, path: string): Promise<string> {
    if (!FILE_TYPES_ALLOWED.includes(file.type)) {
      throw new Error('Tipe file tidak diizinkan')
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('Ukuran file maksimal 10MB')
    }

    const filePath = `${path}/${Date.now()}_${file.name}`
    const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })
    if (error) {
      if (error.message?.includes('bucket') || error.message?.includes('not found')) {
        throw new Error(`Bucket "${bucket}" tidak ditemukan. Jalankan migration SQL terlebih dahulu.`)
      }
      throw error
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(filePath)
    return urlData.publicUrl
  },

  async uploadRapatLampiran(file: File, rapatId: string) {
    const url = await this.uploadFile(file, 'lampiran-rapat', rapatId)
    const { error } = await supabase.from('lampiran_rapat').insert({
      rapat_id: rapatId,
      nama_file: file.name,
      tipe_file: file.type,
      ukuran_file: file.size,
      url,
    })
    if (error) throw error
    return url
  },

  async uploadTindakLanjutLampiran(file: File, tindakLanjutId: string) {
    const url = await this.uploadFile(file, 'lampiran-tindak-lanjut', tindakLanjutId)
    const { error } = await supabase.from('lampiran_tindak_lanjut').insert({
      tindak_lanjut_id: tindakLanjutId,
      nama_file: file.name,
      tipe_file: file.type,
      ukuran_file: file.size,
      url,
    })
    if (error) throw error
    return url
  },

  async uploadAvatar(file: File, userId: string) {
    const url = await this.uploadFile(file, 'avatars', userId)
    const { error: updateError } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId)
    if (updateError) throw updateError
    return url
  },

  async deleteFile(bucket: string, path: string) {
    const { error } = await supabase.storage.from(bucket).remove([path])
    if (error) throw error
  },
}
