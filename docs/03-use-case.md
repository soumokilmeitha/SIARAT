# USE CASE
## SIARAT - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon

### 3.1 Actor Definitions

| Actor | Deskripsi |
|-------|-----------|
| Super Admin | Pengguna dengan akses tak terbatas ke seluruh sistem |
| Administrator | Pengelola operasional sistem sehari-hari |
| Pimpinan | Pejabat struktural yang melakukan monitoring dan approval |
| PIC | Penanggung jawab pelaksanaan tindak lanjut |
| Viewer | Pengguna dengan akses baca saja |

### 3.2 Use Case Diagram (Textual)

```
┌─────────────────────────────────────────────────────┐
│                    SISTEM                            │
│                                                      │
│  ┌─────────────────┐                                │
│  │ UC-01: Login    │◄──────── Super Admin           │
│  └────────┬────────┘         Administrator          │
│           │                  Pimpinan                │
│           │                  PIC                     │
│           │                  Viewer                  │
│  ┌────────┴────────┐                                │
│  │ UC-02: Logout   │                                │
│  └─────────────────┘                                │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-03: Kelola User                           │    │
│  │ (Super Admin, Administrator)                 │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-04: Kelola Rapat                          │    │
│  │ (Super Admin, Administrator)                 │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-05: Kelola Agenda Rapat                   │    │
│  │ (Super Admin, Administrator)                 │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-06: Kelola Keputusan/Hasil Rapat          │    │
│  │ (Super Admin, Administrator)                 │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-07: Kelola Tindak Lanjut                  │    │
│  │ (Super Admin, Administrator, PIC)            │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-08: Update Progress                       │    │
│  │ (PIC)                                        │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-09: Approve Tindak Lanjut                │    │
│  │ (Pimpinan, Administrator)                    │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-10: Upload Dokumen                        │    │
│  │ (Super Admin, Administrator, PIC)            │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-11: Beri Komentar                         │    │
│  │ (Super Admin, Administrator, Pimpinan, PIC)  │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-12: Lihat Dashboard                       │    │
│  │ (Semua Actor)                                │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-13: Lihat Timeline                        │    │
│  │ (Semua Actor)                                │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-14: Export Laporan                        │    │
│  │ (Super Admin, Administrator, Pimpinan)       │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-15: Kelola Master Data                    │    │
│  │ (Super Admin, Administrator)                 │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-16: Cari Global                           │    │
│  │ (Semua Actor)                                │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  ┌──────────────────────────────────────────────┐    │
│  │ UC-17: Lihat Notifikasi                      │    │
│  │ (Semua Actor)                                │    │
│  └──────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

### 3.3 Use Case Specifications

#### UC-01: Login
| Elemen | Detail |
|--------|--------|
| Actor | Semua (belum login) |
| Pre-condition | Actor memiliki akun |
| Post-condition | Actor berhasil login dan mendapatkan session |
| Main Flow | 1. Actor membuka halaman login<br>2. Sistem menampilkan form login<br>3. Actor memasukkan email dan password<br>4. Sistem validasi kredensial<br>5. Sistem redirect ke dashboard sesuai role |
| Alternative Flow | 4a. Email/password salah → tampilkan error<br>4b. Akun nonaktif → tampilkan pesan |

#### UC-02: Logout
| Elemen | Detail |
|--------|--------|
| Actor | Semua (sudah login) |
| Pre-condition | Actor sedang login |
| Post-condition | Session dihapus, redirect ke login |

#### UC-03: Kelola User
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator |
| Pre-condition | Actor sudah login |
| Post-condition | Data user tersimpan/diubah/dihapus |
| Main Flow | 1. Actor memilih menu User<br>2. Sistem menampilkan daftar user<br>3. Actor dapat: tambah/edit/hapus/aktif-nonaktifkan<br>4. Sistem menyimpan perubahan |
| Includes | UC-01 (harus login) |

#### UC-04: Kelola Rapat
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator |
| Pre-condition | Actor sudah login |
| Post-condition | Data rapat tersimpan/diubah/dihapus |
| Main Flow | 1. Actor memilih menu Rapat<br>2. Sistem menampilkan daftar rapat<br>3. Actor klik "Buat Rapat"<br>4. Sistem menampilkan form<br>5. Actor mengisi data rapat<br>6. Sistem validasi dan simpan |

#### UC-05: Kelola Agenda
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator |
| Pre-condition | Rapat sudah dibuat |
| Post-condition | Agenda tersimpan |
| Main Flow | 1. Actor buka detail rapat<br>2. Pilih tab Agenda<br>3. Tambah/edit/hapus agenda<br>4. Sistem menyimpan |

#### UC-06: Kelola Keputusan
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator |
| Pre-condition | Rapat sudah dibuat |
| Post-condition | Keputusan tersimpan |
| Main Flow | 1. Actor buka detail rapat<br>2. Pilih tab Hasil Rapat<br>3. Tambah keputusan (satu rapat bisa banyak keputusan)<br>4. Sistem menyimpan |

#### UC-07: Kelola Tindak Lanjut
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator, PIC |
| Pre-condition | Keputusan sudah dibuat |
| Post-condition | Tindak lanjut tersimpan |
| Main Flow | 1. Dari keputusan, buat tindak lanjut<br>2. Tentukan PIC, deadline, prioritas<br>3. Sistem menyimpan dan membuat notifikasi |

#### UC-08: Update Progress
| Elemen | Detail |
|--------|--------|
| Actor | PIC |
| Pre-condition | PIC memiliki tugas (tindak lanjut) |
| Post-condition | Progress terupdate |
| Main Flow | 1. PIC buka tugasnya<br>2. Update persentase progress<br>3. Upload bukti jika perlu<br>4. Sistem menyimpan dan catat timeline |

#### UC-09: Approve Tindak Lanjut
| Elemen | Detail |
|--------|--------|
| Actor | Pimpinan, Administrator |
| Pre-condition | Tindak lanjut status "Verifikasi" |
| Post-condition | Status berubah "Selesai" atau "Revisi" |
| Main Flow | 1. Actor buka tindak lanjut<br>2. Lihat bukti dan progress<br>3. Setujui (→ Selesai) atau revisi (→ Revisi)<br>4. Sistem menyimpan dan notifikasi PIC |

#### UC-10: Upload Dokumen
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator, PIC |
| Pre-condition | Ada rapat/tindak lanjut terkait |
| Post-condition | File tersimpan |
| Main Flow | 1. Actor buka form upload<br>2. Pilih file (PDF/Word/Excel/dll)<br>3. Sistem validasi tipe dan ukuran<br>4. Upload ke Supabase Storage |

#### UC-11: Komentar
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator, Pimpinan, PIC |
| Pre-condition | Ada tindak lanjut |
| Post-condition | Komentar tersimpan |
| Main Flow | 1. Actor buka detail tugas<br>2. Buka tab komentar<br>3. Tulis komentar (bisa mention @user)<br>4. Submit → tersimpan real-time |

#### UC-12: Dashboard
| Elemen | Detail |
|--------|--------|
| Actor | Semua |
| Pre-condition | Login |
| Post-condition | Menampilkan data sesuai role |
| Main Flow | 1. Actor login<br>2. Redirect ke dashboard<br>3. Sistem menampilkan widget dan grafik |

#### UC-13: Timeline
| Elemen | Detail |
|--------|--------|
| Actor | Semua |
| Pre-condition | Login |
| Post-condition | Timeline ditampilkan |
| Main Flow | 1. Actor buka halaman timeline<br>2. Sistem menampilkan aktivitas kronologis |

#### UC-14: Export Laporan
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator, Pimpinan |
| Pre-condition | Ada data |
| Post-condition | File laporan terdownload |
| Main Flow | 1. Actor buka halaman laporan<br>2. Pilih filter<br>3. Klik export (PDF/Excel/Word)<br>4. Sistem generate dan download |

#### UC-15: Kelola Master Data
| Elemen | Detail |
|--------|--------|
| Actor | Super Admin, Administrator |
| Pre-condition | Login |
| Post-condition | Data master tersimpan |
| Main Flow | 1. Pilih menu Master Data<br>2. Pilih submenu (Unit/Jabatan/Kategori/Prioritas/Status)<br>3. CRUD data |

#### UC-16: Cari Global
| Elemen | Detail |
|--------|--------|
| Actor | Semua |
| Pre-condition | Login |
| Post-condition | Hasil pencarian ditampilkan |
| Main Flow | 1. Klik search bar (atas)<br>2. Ketik kata kunci<br>3. Sistem mencari di semua modul<br>4. Tampilkan hasil |

#### UC-17: Notifikasi
| Elemen | Detail |
|--------|--------|
| Actor | Semua |
| Pre-condition | Login |
| Post-condition | Notifikasi dibaca |
| Main Flow | 1. Sistem kirim notifikasi real-time<br>2. Actor lihat bell icon<br>3. Klik untuk detail<br>4. Mark as read |
