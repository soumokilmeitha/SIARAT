# ERD (Entity Relationship Diagram)
## SIARAT - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon

### 6.1 Entity List

```
┌─────────────────────────────────────────────────────────────────────┐
│                          ENTITY RELATIONSHIPS                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  profiles ───────< users                                            │
│       │                                                              │
│       ├───────< unit_kerja                                           │
│       ├───────< jabatan                                              │
│       │                                                              │
│  unit_kerja ───────< profiles                                        │
│                                                                      │
│  rapat ───────────< agenda_rapat                                     │
│    │               < keputusan_rapat                                 │
│    │               < peserta_rapat                                   │
│    │               < lampiran_rapat                                  │
│    │               < kategori_rapat (FK)                             │
│    │                                                                 │
│  keputusan_rapat ──< tindak_lanjut                                   │
│                                                                      │
│  tindak_lanjut ────< timeline_aktivitas                              │
│    │               < komentar                                        │
│    │               < lampiran_tindak_lanjut                          │
│    │               < profiles (PIC - FK)                             │
│    │               < unit_kerja (FK)                                 │
│    │               < prioritas (FK)                                  │
│    │               < status (FK)                                     │
│    │                                                                 │
│  notifikasi ───────< profiles (FK - penerima)                        │
│                                                                      │
│  kategori_rapat ───< rapat                                           │
│                                                                      │
│  prioritas                                                           │
│                                                                      │
│  status                                                              │
│                                                                      │
│  jabatan                                                             │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 6.2 Detail Entity & Attributes

#### Table: profiles (Extended User Data)
```
┌─────────────────────────────────────────────┐
│                  profiles                    │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ email            VARCHAR(255)          │
│    │ nama             VARCHAR(255)          │
│    │ nip              VARCHAR(50)           │
│    │ role             ENUM('super_admin',   │
│    │                    'admin',            │
│    │                    'pimpinan',         │
│    │                    'pic',              │
│    │                    'viewer')           │
│ FK │ unit_kerja_id    UUID                  │
│ FK │ jabatan_id       UUID                  │
│    │ avatar_url       TEXT                  │
│    │ is_active        BOOLEAN (default true)│
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: unit_kerja
```
┌─────────────────────────────────────────────┐
│                unit_kerja                    │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ nama             VARCHAR(255)          │
│    │ kode             VARCHAR(50)           │
│    │ deskripsi        TEXT                  │
│    │ is_active        BOOLEAN (default true)│
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: jabatan
```
┌─────────────────────────────────────────────┐
│                  jabatan                     │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ nama             VARCHAR(255)          │
│    │ deskripsi        TEXT                  │
│    │ is_active        BOOLEAN (default true)│
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: kategori_rapat
```
┌─────────────────────────────────────────────┐
│              kategori_rapat                  │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ nama             VARCHAR(255)          │
│    │ warna            VARCHAR(7)            │
│    │ deskripsi        TEXT                  │
│    │ is_active        BOOLEAN (default true)│
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: prioritas
```
┌─────────────────────────────────────────────┐
│                 prioritas                    │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ nama             VARCHAR(50)           │
│    │ warna            VARCHAR(7)            │
│    │ icon             VARCHAR(50)           │
│    │ urutan           INT                   │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: status
```
┌─────────────────────────────────────────────┐
│                   status                     │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ nama             VARCHAR(50)           │
│    │ kategori         VARCHAR(50)           │
│    │ warna            VARCHAR(7)            │
│    │ urutan           INT                   │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: rapat
```
┌─────────────────────────────────────────────┐
│                   rapat                      │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│    │ nomor_rapat      VARCHAR(50) UNIQUE    │
│    │ judul            VARCHAR(255)          │
│ FK │ kategori_id      UUID                  │
│    │ tanggal          DATE                  │
│    │ jam_mulai        TIME                  │
│    │ jam_selesai      TIME                  │
│    │ tempat           VARCHAR(255)          │
│ FK │ pimpinan_id      UUID (→ profiles)     │
│ FK │ moderator_id     UUID (→ profiles)     │
│ FK │ notulis_id       UUID (→ profiles)     │
│    │ ringkasan        TEXT                  │
│    │ status           VARCHAR(50)           │
│    │ created_by       UUID (→ profiles)     │
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: peserta_rapat
```
┌─────────────────────────────────────────────┐
│               peserta_rapat                  │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ rapat_id         UUID                  │
│ FK │ profile_id       UUID                  │
│    │ status_hadir     VARCHAR(20)           │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: agenda_rapat
```
┌─────────────────────────────────────────────┐
│               agenda_rapat                   │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ rapat_id         UUID                  │
│    │ judul            VARCHAR(255)          │
│    │ deskripsi        TEXT                  │
│    │ durasi_menit     INT                   │
│    │ urutan           INT                   │
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: keputusan_rapat
```
┌─────────────────────────────────────────────┐
│              keputusan_rapat                 │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ rapat_id         UUID                  │
│    │ nomor_urut       INT                   │
│    │ isi_keputusan    TEXT                  │
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: tindak_lanjut
```
┌─────────────────────────────────────────────┐
│               tindak_lanjut                  │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ keputusan_id     UUID                  │
│    │ judul            VARCHAR(255)          │
│    │ deskripsi        TEXT                  │
│ FK │ pic_id           UUID (→ profiles)     │
│ FK │ unit_kerja_id    UUID                  │
│    │ deadline         DATE                  │
│ FK │ prioritas_id     UUID                  │
│ FK │ status_id        UUID                  │
│    │ progress         INT (0-100)           │
│    │ tanggal_mulai    DATE                  │
│    │ tanggal_selesai  DATE                  │
│    │ catatan          TEXT                  │
│    │ created_by       UUID (→ profiles)     │
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: timeline_aktivitas
```
┌─────────────────────────────────────────────┐
│            timeline_aktivitas                │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ tindak_lanjut_id UUID                  │
│ FK │ user_id          UUID (→ profiles)     │
│    │ aksi             VARCHAR(100)          │
│    │ keterangan       TEXT                  │
│    │ metadata         JSONB                 │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: komentar
```
┌─────────────────────────────────────────────┐
│                 komentar                     │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ tindak_lanjut_id UUID                  │
│ FK │ user_id          UUID (→ profiles)     │
│ PK? │parent_id        UUID (→ komentar)     │
│    │ isi              TEXT                  │
│    │ mentions         UUID[]                │
│    │ created_at       TIMESTAMPTZ           │
│    │ updated_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: lampiran_rapat
```
┌─────────────────────────────────────────────┐
│              lampiran_rapat                  │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ rapat_id         UUID                  │
│    │ nama_file        VARCHAR(255)          │
│    │ tipe_file        VARCHAR(100)          │
│    │ ukuran_file      INT                   │
│    │ url              TEXT                  │
│    │ created_by       UUID (→ profiles)     │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: lampiran_tindak_lanjut
```
┌─────────────────────────────────────────────┐
│          lampiran_tindak_lanjut              │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ tindak_lanjut_id UUID                  │
│    │ nama_file        VARCHAR(255)          │
│    │ tipe_file        VARCHAR(100)          │
│    │ ukuran_file      INT                   │
│    │ url              TEXT                  │
│    │ created_by       UUID (→ profiles)     │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

#### Table: notifikasi
```
┌─────────────────────────────────────────────┐
│                notifikasi                    │
├─────────────────────────────────────────────┤
│ PK │ id               UUID                  │
│ FK │ user_id          UUID (→ profiles)     │
│    │ judul            VARCHAR(255)          │
│    │ pesan            TEXT                  │
│    │ tipe             VARCHAR(50)           │
│    │ is_read          BOOLEAN (default false)│
│    │ link             TEXT                  │
│    │ created_at       TIMESTAMPTZ           │
└─────────────────────────────────────────────┘
```

### 6.3 Relationships Summary

```
profiles (1) ──── (N) rapat [sebagai pimpinan]
profiles (1) ──── (N) rapat [sebagai moderator]
profiles (1) ──── (N) rapat [sebagai notulis]
profiles (1) ──── (N) rapat [created_by]
profiles (1) ──── (N) peserta_rapat
profiles (1) ──── (N) tindak_lanjut [sebagai PIC]
profiles (1) ──── (N) tindak_lanjut [created_by]
profiles (1) ──── (N) komentar
profiles (1) ──── (N) timeline_aktivitas
profiles (1) ──── (N) notifikasi
profiles (N) ──── (1) unit_kerja
profiles (N) ──── (1) jabatan

unit_kerja (1) ──── (N) profiles
unit_kerja (1) ──── (N) tindak_lanjut

rapat (1) ──── (N) agenda_rapat
rapat (1) ──── (N) keputusan_rapat
rapat (1) ──── (N) peserta_rapat
rapat (1) ──── (N) lampiran_rapat
rapat (N) ──── (1) kategori_rapat

keputusan_rapat (1) ──── (N) tindak_lanjut

tindak_lanjut (1) ──── (N) timeline_aktivitas
tindak_lanjut (1) ──── (N) komentar
tindak_lanjut (1) ──── (N) lampiran_tindak_lanjut
tindak_lanjut (N) ──── (1) prioritas
tindak_lanjut (N) ──── (1) status
```
