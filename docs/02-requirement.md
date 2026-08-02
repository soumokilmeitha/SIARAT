# REQUIREMENT
## SIARAT - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon

### 2.1 Functional Requirements

#### FR-01: Authentication & Authorization
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-01.01 | Login dengan email dan password | Tinggi |
| FR-01.02 | Logout | Tinggi |
| FR-01.03 | Forgot password (email reset link) | Tinggi |
| FR-01.04 | Reset password dengan token | Tinggi |
| FR-01.05 | Update profile | Sedang |
| FR-01.06 | Change password | Sedang |
| FR-01.07 | Role-based access control (5 role) | Tinggi |

#### FR-02: Dashboard
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-02.01 | Menampilkan widget jumlah rapat | Tinggi |
| FR-02.02 | Menampilkan widget jumlah tindak lanjut | Tinggi |
| FR-02.03 | Menampilkan widget status (belum/berjalan/selesai) | Tinggi |
| FR-02.04 | Menampilkan widget keterlambatan | Tinggi |
| FR-02.05 | Grafik progress per unit kerja | Sedang |
| FR-02.06 | Grafik progress per PIC | Sedang |
| FR-02.07 | Grafik progress bulanan | Sedang |
| FR-02.08 | Pie chart status | Sedang |
| FR-02.09 | Top 10 deadline mendekat | Sedang |
| FR-02.10 | Top 10 terlambat | Sedang |
| FR-02.11 | Aktivitas terbaru (real-time) | Sedang |
| FR-02.12 | Dashboard pimpinan dengan traffic light | Tinggi |

#### FR-03: Manajemen Rapat
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-03.01 | Buat rapat baru | Tinggi |
| FR-03.02 | Edit rapat | Tinggi |
| FR-03.03 | Hapus rapat | Tinggi |
| FR-03.04 | Lihat detail rapat | Tinggi |
| FR-03.05 | List rapat dengan pagination | Tinggi |
| FR-03.06 | Search rapat | Tinggi |
| FR-03.07 | Filter rapat (tanggal, status, kategori) | Tinggi |
| FR-03.08 | Upload lampiran rapat | Sedang |

#### FR-04: Agenda Rapat
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-04.01 | Tambah agenda ke rapat | Tinggi |
| FR-04.02 | Edit agenda | Tinggi |
| FR-04.03 | Hapus agenda | Tinggi |
| FR-04.04 | Urutkan agenda | Sedang |

#### FR-05: Hasil Rapat / Keputusan
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-05.01 | Tambah keputusan per rapat | Tinggi |
| FR-05.02 | Edit keputusan | Tinggi |
| FR-05.03 | Hapus keputusan | Tinggi |
| FR-05.04 | Satu rapat memiliki banyak keputusan | Tinggi |

#### FR-06: Tindak Lanjut
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-06.01 | Buat tindak lanjut dari keputusan | Tinggi |
| FR-06.02 | Edit tindak lanjut | Tinggi |
| FR-06.03 | Hapus tindak lanjut | Tinggi |
| FR-06.04 | Assign PIC | Tinggi |
| FR-06.05 | Tentukan deadline | Tinggi |
| FR-06.06 | Update progress (persentase) | Tinggi |
| FR-06.07 | Upload bukti progress | Sedang |
| FR-06.08 | Ubah status | Tinggi |
| FR-06.09 | Tambah catatan | Sedang |
| FR-06.10 | Verifikasi oleh admin | Tinggi |

#### FR-07: Timeline / Aktivitas
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-07.01 | Catat otomatis semua aktivitas | Tinggi |
| FR-07.02 | Tampilkan timeline per tugas | Sedang |
| FR-07.03 | Tampilkan timeline global | Sedang |

#### FR-08: Komentar
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-08.01 | Tambah komentar thread | Sedang |
| FR-08.02 | Mention user dalam komentar | Sedang |
| FR-08.03 | Lihat riwayat komentar | Sedang |

#### FR-09: Notifikasi
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-09.01 | Notifikasi dalam aplikasi (real-time) | Tinggi |
| FR-09.02 | Notifikasi deadline H-7 | Sedang |
| FR-09.03 | Notifikasi deadline H-3 | Sedang |
| FR-09.04 | Notifikasi deadline H-1 | Sedang |
| FR-09.05 | Notifikasi hari H | Sedang |
| FR-09.06 | Notifikasi keterlambatan | Tinggi |
| FR-09.07 | Mark notifikasi sebagai dibaca | Sedang |

#### FR-10: Pencarian Global
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-10.01 | Search berdasarkan judul | Tinggi |
| FR-10.02 | Search berdasarkan PIC | Tinggi |
| FR-10.03 | Search berdasarkan status | Sedang |
| FR-10.04 | Search berdasarkan deadline | Sedang |
| FR-10.05 | Search berdasarkan nomor rapat | Sedang |
| FR-10.06 | Search berdasarkan kategori | Sedang |
| FR-10.07 | Search berdasarkan unit kerja | Sedang |

#### FR-11: Filter
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-11.01 | Filter berdasarkan tanggal | Tinggi |
| FR-11.02 | Filter berdasarkan status | Tinggi |
| FR-11.03 | Filter berdasarkan PIC | Sedang |
| FR-11.04 | Filter berdasarkan unit kerja | Sedang |
| FR-11.05 | Filter berdasarkan kategori | Sedang |
| FR-11.06 | Filter berdasarkan prioritas | Sedang |

#### FR-12: Laporan
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-12.01 | Export PDF | Sedang |
| FR-12.02 | Export Excel | Sedang |
| FR-12.03 | Export Word | Sedang |
| FR-12.04 | Filter laporan bulanan | Sedang |
| FR-12.05 | Filter laporan tahunan | Sedang |
| FR-12.06 | Filter per unit | Sedang |
| FR-12.07 | Filter per PIC | Sedang |
| FR-12.08 | Filter per status | Sedang |
| FR-12.09 | Filter per rapat | Sedang |

#### FR-13: Master Data
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-13.01 | CRUD unit kerja | Tinggi |
| FR-13.02 | CRUD jabatan | Tinggi |
| FR-13.03 | CRUD kategori rapat | Tinggi |
| FR-13.04 | CRUD jenis prioritas | Tinggi |
| FR-13.05 | CRUD status | Sedang |

#### FR-14: Manajemen User
| ID | Deskripsi | Prioritas |
|----|-----------|-----------|
| FR-14.01 | CRUD user | Tinggi |
| FR-14.02 | Assign role ke user | Tinggi |
| FR-14.03 | Assign unit kerja ke user | Tinggi |
| FR-14.04 | Aktif/nonaktifkan user | Sedang |

### 2.2 Non-Functional Requirements

| ID | Deskripsi | Target |
|----|-----------|--------|
| NFR-01 | Waktu loading halaman | < 2 detik |
| NFR-02 | Waktu response API | < 500ms |
| NFR-03 | Concurrent users support | 100+ |
| NFR-04 | Keamanan data | Enkripsi, RLS, HTTPS |
| NFR-05 | Ketersediaan sistem | 99.9% uptime |
| NFR-06 | Backup data | Otomatis setiap hari |
| NFR-07 | Kompatibilitas browser | Chrome, Firefox, Safari, Edge |
| NFR-08 | Responsive design | Desktop, Tablet, Mobile |
| NFR-09 | Aksesibilitas | WCAG 2.1 AA |
| NFR-10 | Dokumentasi API | OpenAPI/Swagger |

### 2.3 User Stories

#### Super Admin
- "Sebagai Super Admin, saya ingin mengelola seluruh aspek sistem"
- "Sebagai Super Admin, saya ingin mengelola user dan role"
- "Sebagai Super Admin, saya ingin melihat semua data tanpa batasan"

#### Administrator
- "Sebagai Admin, saya ingin membuat dan mengelola rapat"
- "Sebagai Admin, saya ingin mengelola user dan unit kerja"
- "Sebagai Admin, saya ingin memverifikasi tindak lanjut"

#### Pimpinan
- "Sebagai Pimpinan, saya ingin melihat dashboard monitoring"
- "Sebagai Pimpinan, saya ingin menyetujui hasil kerja"
- "Sebagai Pimpinan, saya ingin memberikan komentar"

#### PIC
- "Sebagai PIC, saya ingin melihat tugas saya"
- "Sebagai PIC, saya ingin mengupdate progress"
- "Sebagai PIC, saya ingin mengupload bukti"

#### Viewer
- "Sebagai Viewer, saya ingin melihat data yang tersedia"
- "Sebagai Viewer, saya tidak bisa menambah/mengubah data"
