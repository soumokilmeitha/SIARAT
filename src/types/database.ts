export interface Profile {
  id: string
  email: string
  nama: string
  nip?: string | null
  role: 'super_admin' | 'admin' | 'pimpinan' | 'pic' | 'viewer'
  unit_kerja_id?: string | null
  jabatan_id?: string | null
  avatar_url?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  unit_kerja?: UnitKerja | null
  jabatan?: Jabatan | null
}

export interface UnitKerja {
  id: string
  nama: string
  kode: string
  deskripsi?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Jabatan {
  id: string
  nama: string
  deskripsi?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface KategoriRapat {
  id: string
  nama: string
  warna: string
  deskripsi?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Prioritas {
  id: string
  nama: string
  warna: string
  icon?: string | null
  urutan: number
  created_at: string
}

export interface Status {
  id: string
  nama: string
  kategori: string
  warna: string
  urutan: number
  created_at: string
}

export interface Rapat {
  id: string
  nomor_rapat: string
  judul: string
  kategori_id: string
  tanggal: string
  jam_mulai: string
  jam_selesai?: string | null
  tempat: string
  ringkasan?: string | null
  status: string
  created_by: string
  created_at: string
  updated_at: string
  drive_folder_id?: string | null
  google_doc_id?: string | null
  google_doc_url?: string | null
  kategori?: KategoriRapat | null
  pimpinan_list?: Profile[]
  anggota_list?: Profile[]
  opd_list?: UnitKerja[]
}

export interface PesertaRapat {
  id: string
  rapat_id: string
  profile_id?: string | null
  nama?: string | null
  jabatan?: string | null
  status_hadir: 'hadir' | 'tidak_hadir' | 'izin'
  created_at: string
  profile?: Profile | null
}

export interface AgendaRapat {
  id: string
  rapat_id: string
  judul: string
  deskripsi?: string | null
  durasi_menit?: number | null
  urutan: number
  created_at: string
  updated_at: string
}

export interface KeputusanRapat {
  id: string
  rapat_id: string
  nomor_urut: number
  isi_keputusan: string
  created_at: string
  updated_at: string
  rapat?: Rapat | null
}

export interface TindakLanjut {
  id: string
  keputusan_id: string
  judul: string
  deskripsi?: string | null
  pic_id?: string | null
  unit_kerja_id?: string | null
  deadline: string
  prioritas_id: string
  status_id: string
  progress: number
  tanggal_mulai?: string | null
  tanggal_selesai?: string | null
  catatan?: string | null
  created_by: string
  created_at: string
  updated_at: string
  pic?: Profile | null
  unit?: UnitKerja | null
  prioritas?: Prioritas | null
  status?: Status | null
  keputusan?: KeputusanRapat | null
}

export interface TimelineAktivitas {
  id: string
  tindak_lanjut_id?: string | null
  user_id: string
  aksi: string
  keterangan?: string | null
  metadata?: Record<string, unknown>
  created_at: string
  user?: Profile | null
  tindak_lanjut?: TindakLanjut | null
}

export interface Komentar {
  id: string
  tindak_lanjut_id: string
  user_id: string
  parent_id?: string | null
  isi: string
  mentions: string[]
  created_at: string
  updated_at: string
  user?: Profile | null
}

export interface LampiranRapat {
  id: string
  rapat_id: string
  nama_file: string
  tipe_file: string
  ukuran_file: number
  url: string
  created_by: string
  created_at: string
  rapat?: Rapat | null
}

export interface LampiranTindakLanjut {
  id: string
  tindak_lanjut_id: string
  nama_file: string
  tipe_file: string
  ukuran_file: number
  url: string
  created_by: string
  created_at: string
  tindak_lanjut?: TindakLanjut | null
}

export interface Notifikasi {
  id: string
  user_id: string
  judul: string
  pesan: string
  tipe: string
  is_read: boolean
  link?: string | null
  created_at: string
}
