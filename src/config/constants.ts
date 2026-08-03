export const APP_NAME = 'SIARAT'
export const APP_DESC = 'Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon'
export const APP_VERSION = '1.0.0'

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  PIMPINAN: 'pimpinan',
  PIC: 'pic',
  VIEWER: 'viewer',
} as const

export const STATUS_TINDAK_LANJUT = {
  BELUM_MULAI: 'Belum Mulai',
  BERJALAN: 'Berjalan',
  PENDING: 'Pending',
  REVISI: 'Revisi',
  VERIFIKASI: 'Verifikasi',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
} as const

export const PRIORITAS = {
  RENDAH: 'Rendah',
  SEDANG: 'Sedang',
  TINGGI: 'Tinggi',
  URGENT: 'Urgent',
} as const

export const RAPAT_STATUS = {
  DIRENCANAKAN: 'direncanakan',
  BERLANGSUNG: 'berlangsung',
  SELESAI: 'selesai',
  DIBATALKAN: 'dibatalkan',
} as const

export const JENIS_RAPAT = [
  'Rapat Dengar Pendapat (RDP)',
  'Rapat Internal',
  'Rapat Kerja',
  'Audiensi',
  'On The Spot',
  'Kunjungan Kerja',
  'Rapat Koordinasi',
] as const

export const FILE_TYPES_ALLOWED = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'application/x-rar-compressed',
  'image/jpeg',
  'image/png',
  'video/mp4',
  'video/mpeg',
]

export const MAX_FILE_SIZE = 10 * 1024 * 1024

export const ITEMS_PER_PAGE = 10
