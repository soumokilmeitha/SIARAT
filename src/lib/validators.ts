import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Email tidak valid'),
})

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Password minimal 6 karakter'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
})

export const profileSchema = z.object({
  nama: z.string().min(1, 'Nama wajib diisi'),
  nip: z.string().optional(),
  unit_kerja_id: z.string().optional(),
  jabatan_id: z.string().optional(),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password saat ini wajib diisi'),
  newPassword: z.string().min(6, 'Password minimal 6 karakter'),
  confirmNewPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'Password tidak cocok',
  path: ['confirmNewPassword'],
})

export const rapatSchema = z.object({
  nomor_rapat: z.string().min(1, 'Nomor rapat wajib diisi'),
  judul: z.string().min(1, 'Judul rapat wajib diisi'),
  kategori_id: z.string().min(1, 'Jenis Rapat wajib dipilih'),
  tanggal: z.string().min(1, 'Tanggal wajib diisi'),
  jam_mulai: z.string().min(1, 'Jam mulai wajib diisi'),
  jam_selesai: z.string().optional(),
  tempat: z.string().min(1, 'Tempat wajib diisi'),
  pimpinan_ids: z.array(z.string()).min(1, 'Pimpinan wajib dipilih'),
  anggota_ids: z.array(z.string()).min(1, 'Anggota Komisi wajib dipilih'),
  opd_ids: z.array(z.string()).min(1, 'Daftar OPD wajib dipilih'),
  ringkasan: z.string().optional(),
  peserta: z.array(z.string()).optional(),
})

export const agendaSchema = z.object({
  judul: z.string().min(1, 'Judul agenda wajib diisi'),
  deskripsi: z.string().optional(),
  durasi_menit: z.number().optional(),
})

export const keputusanSchema = z.object({
  isi_keputusan: z.string().min(1, 'Isi keputusan wajib diisi'),
})

export const tindakLanjutSchema = z.object({
  judul: z.string().min(1, 'Judul wajib diisi'),
  deskripsi: z.string().optional(),
  pic_id: z.string().min(1, 'PIC wajib dipilih'),
  unit_kerja_id: z.string().min(1, 'Unit kerja wajib dipilih'),
  deadline: z.string().min(1, 'Deadline wajib diisi'),
  prioritas_id: z.string().min(1, 'Prioritas wajib dipilih'),
  status_id: z.string().min(1, 'Status wajib dipilih'),
  progress: z.number().min(0).max(100).default(0),
  tanggal_mulai: z.string().optional(),
  tanggal_selesai: z.string().optional(),
  catatan: z.string().optional(),
})

export const userSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter').optional(),
  nama: z.string().min(1, 'Nama wajib diisi'),
  nip: z.string().optional(),
  role: z.enum(['super_admin', 'admin', 'pimpinan', 'pic', 'viewer']),
  unit_kerja_id: z.string().optional(),
  jabatan_id: z.string().optional(),
})

export const unitKerjaSchema = z.object({
  nama: z.string().min(1, 'Nama unit kerja wajib diisi'),
  kode: z.string().min(1, 'Kode unit kerja wajib diisi'),
  deskripsi: z.string().optional(),
})

export const jabatanSchema = z.object({
  nama: z.string().min(1, 'Nama jabatan wajib diisi'),
  deskripsi: z.string().optional(),
})

export const kategoriRapatSchema = z.object({
  nama: z.string().min(1, 'Nama jenis rapat wajib diisi'),
  warna: z.string().default('#3B82F6'),
  deskripsi: z.string().optional(),
})

export const komentarSchema = z.object({
  isi: z.string().min(1, 'Komentar tidak boleh kosong'),
})

export type LoginForm = z.infer<typeof loginSchema>
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>
export type ProfileForm = z.infer<typeof profileSchema>
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>
export type RapatForm = z.infer<typeof rapatSchema>
export type AgendaForm = z.infer<typeof agendaSchema>
export type KeputusanForm = z.infer<typeof keputusanSchema>
export type TindakLanjutForm = z.infer<typeof tindakLanjutSchema>
export type UserForm = z.infer<typeof userSchema>
export type UnitKerjaForm = z.infer<typeof unitKerjaSchema>
export type JabatanForm = z.infer<typeof jabatanSchema>
export type KategoriRapatForm = z.infer<typeof kategoriRapatSchema>
export type KomentarForm = z.infer<typeof komentarSchema>
