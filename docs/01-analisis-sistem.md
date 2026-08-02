# ANALISIS SISTEM
## SIARAT - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon

### 1.1 Latar Belakang

Dalam lingkungan organisasi modern, rapat adalah alat koordinasi utama. Namun, permasalahan klasik yang sering terjadi adalah:

- Hasil rapat tidak terdokumentasi dengan baik
- Tindak lanjut tidak termonitor
- Deadline terlewat
- Tidak ada accountability
- Sulit melacak progress
- Data tersebar di dokumen statis

**SIARAT** hadir sebagai solusi enterprise untuk mengelola administrasi rapat dan memonitoring tindak lanjut hasil rapat secara real-time, terstruktur, dan akuntabel.

### 1.2 Tujuan Sistem

1. Mendokumentasikan seluruh hasil rapat secara digital dan terstruktur
2. Memonitor tindak lanjut hasil rapat secara real-time
3. Meningkatkan akuntabilitas setiap PIC
4. Memberikan visibilitas penuh kepada pimpinan
5. Menyediakan early warning system untuk deadline
6. Menghasilkan laporan otomatis

### 1.3 Arsitektur Sistem

```
┌─────────────────────────────────────────────┐
│              FRONTEND (React)                │
│  Vite + TypeScript + TailwindCSS + Shadcn    │
├─────────────────────────────────────────────┤
│              API LAYER (Supabase)            │
│  REST API + Realtime Subscription            │
├─────────────────────────────────────────────┤
│           DATABASE (PostgreSQL)              │
│  Supabase Managed                            │
├─────────────────────────────────────────────┤
│         AUTHENTICATION (Supabase Auth)       │
│  Email/Password + Row Level Security         │
├─────────────────────────────────────────────┤
│         STORAGE (Supabase Storage)           │
│  Dokumen + Lampiran                          │
└─────────────────────────────────────────────┘
```

### 1.4 Stack Decision Record

| Keputusan | Alternatif | Alasan |
|-----------|-----------|--------|
| React + Vite | Next.js, CRA | Client-side SPA sudah cukup, Vite sangat cepat |
| TypeScript | JavaScript | Type safety untuk enterprise |
| TailwindCSS | Bootstrap, MUI | Fleksibilitas tinggi, bundle kecil |
| Shadcn UI | MUI, Antd | Komponen modern, accessible, mudah dikustom |
| Supabase | Firebase, Laravel | PostgreSQL native, realtime, RLS, lebih mature |
| Zustand | Redux, Context | Simple, performant, TypeScript friendly |
| TanStack Query | SWR, RTK Query | Caching canggih, pagination, infinite query |
| TanStack Table | react-table v7 | Headless, fleksibel, fitur lengkap |
| Recharts | Chart.js, D3 | React native, deklaratif, ringan |
| FullCalendar | react-big-calendar | Fitur lengkap, stabil, mature |
| Zod | Yup, Joi | TypeScript first, komposisi bagus |
| React Hook Form | Formik | Performa tinggi,減少 re-render |

### 1.5 Data Flow

```
User → React Component → React Hook Form → Zod Validation
    → TanStack Query Mutation → Supabase Client
        → RLS Policy Check → PostgreSQL
            → Realtime Broadcast → UI Update
```

### 1.6 Struktur Organisasi Pengguna

```
Super Admin
  └── Administrator
        └── Pimpinan
              └── PIC
                    └── Viewer
```

- **Super Admin**: Akses penuh ke seluruh sistem
- **Admin**: Mengelola operasional sehari-hari
- **Pimpinan**: Monitoring dan approval
- **PIC**: Eksekusi tugas
- **Viewer**: Read-only

### 1.7 Modul Utama

1. **Dashboard** - Overview real-time dengan widget dan grafik
2. **Rapat** - Manajemen rapat CRUD
3. **Agenda** - Agenda per rapat
4. **Notulen** - Notulen digital
5. **Tindak Lanjut** - Tracking tugas dan progress
6. **Timeline** - Aktivitas otomatis
7. **Kalender** - Visualisasi jadwal
8. **Dokumen** - Manajemen file
9. **Laporan** - Export PDF/Excel/Word
10. **Master Data** - Unit Kerja, Jabatan, Kategori
11. **User** - Manajemen pengguna
12. **Pengaturan** - Konfigurasi sistem

### 1.8 Alur Bisnis Utama

```
Buat Rapat → Tambah Agenda → Notulensi → 
Tentukan Keputusan → Assign PIC → 
Monitor Progress → Verifikasi → Selesai
```

### 1.9 Status Workflow Tindak Lanjut

```
Belum Mulai → Berjalan → Pending
    ↓                          ↓
Berjalan ← Revisi         Verifikasi → Selesai
    
(Dibatalkan bisa dari status mana saja)
```

### 1.10 Model Keamanan

- **Row Level Security (RLS)**: Setiap user hanya bisa mengakses data sesuai role
- **Protected Routes**: Frontend guard berdasarkan role
- **Validasi**: Zod di client, RLS di server
- **File Validation**: Tipe dan ukuran file dibatasi
- **Audit Trail**: Semua aktivitas tercatat di timeline

### 1.11 Kebutuhan Non-Fungsional

| Aspek | Target |
|-------|--------|
| Response Time | < 2 detik |
| Uptime | 99.9% |
| Concurrent User | 100+ |
| Data Retention | 5 tahun |
| Backup | Harian otomatis |
| Security | HTTPS, RLS, RBAC |
| Accessibility | WCAG 2.1 AA |
| Mobile Support | Responsive 320px+ |
| Browser Support | Chrome, Firefox, Safari, Edge (2 versi terakhir) |
