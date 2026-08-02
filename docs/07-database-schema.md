# DATABASE SCHEMA
## SIARAT - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon

### 7.1 Migration SQL (Supabase)

```sql
-- =============================================
-- SIARAT - Database Schema
-- Supabase PostgreSQL Migration
-- =============================================

-- 0. EXTENSIONS
-- =============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ENUM TYPES
-- =============================================
CREATE TYPE user_role AS ENUM (
  'super_admin',
  'admin',
  'pimpinan',
  'pic',
  'viewer'
);

CREATE TYPE status_hadir AS ENUM (
  'hadir',
  'tidak_hadir',
  'izin'
);

CREATE TYPE tipe_notifikasi AS ENUM (
  'deadline_h7',
  'deadline_h3',
  'deadline_h1',
  'deadline_h0',
  'terlambat',
  'tugas_baru',
  'progress_update',
  'komentar_baru',
  'mention',
  'approval',
  'revisi',
  'selesai'
);

-- 2. TABLES MASTER DATA
-- =============================================

-- 2.1 unit_kerja
CREATE TABLE unit_kerja (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(255) NOT NULL,
  kode VARCHAR(50) UNIQUE NOT NULL,
  deskripsi TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_unit_kerja_nama ON unit_kerja(nama);
CREATE INDEX idx_unit_kerja_kode ON unit_kerja(kode);

-- 2.2 jabatan
CREATE TABLE jabatan (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_jabatan_nama ON jabatan(nama);

-- 2.3 kategori_rapat
CREATE TABLE kategori_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(255) NOT NULL,
  warna VARCHAR(7) DEFAULT '#3B82F6',
  deskripsi TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.4 prioritas
CREATE TABLE prioritas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(50) NOT NULL,
  warna VARCHAR(7) NOT NULL,
  icon VARCHAR(50),
  urutan INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO prioritas (nama, warna, icon, urutan) VALUES
  ('Rendah', '#22C55E', 'arrow-down', 1),
  ('Sedang', '#EAB308', 'minus', 2),
  ('Tinggi', '#F97316', 'arrow-up', 3),
  ('Urgent', '#EF4444', 'alert-triangle', 4);

-- 2.5 status
CREATE TABLE status (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(50) NOT NULL,
  kategori VARCHAR(50) NOT NULL,
  warna VARCHAR(7) NOT NULL,
  urutan INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO status (nama, kategori, warna, urutan) VALUES
  ('Belum Mulai', 'belum_mulai', '#6B7280', 1),
  ('Berjalan', 'berjalan', '#3B82F6', 2),
  ('Pending', 'pending', '#EAB308', 3),
  ('Revisi', 'revisi', '#F97316', 4),
  ('Verifikasi', 'verifikasi', '#8B5CF6', 5),
  ('Selesai', 'selesai', '#22C55E', 6),
  ('Dibatalkan', 'dibatalkan', '#EF4444', 7);

-- 3. TABLE PROFILES (Extended User)
-- =============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  nama VARCHAR(255) NOT NULL,
  nip VARCHAR(50),
  role user_role NOT NULL DEFAULT 'viewer',
  unit_kerja_id UUID REFERENCES unit_kerja(id) ON DELETE SET NULL,
  jabatan_id UUID REFERENCES jabatan(id) ON DELETE SET NULL,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_unit_kerja ON profiles(unit_kerja_id);
CREATE INDEX idx_profiles_email ON profiles(email);

-- 4. TABLE RAPAT
-- =============================================
CREATE TABLE rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nomor_rapat VARCHAR(50) UNIQUE NOT NULL,
  judul VARCHAR(255) NOT NULL,
  kategori_id UUID REFERENCES kategori_rapat(id) ON DELETE RESTRICT,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME,
  tempat VARCHAR(255) NOT NULL,
  pimpinan_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  moderator_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  notulis_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  ringkasan TEXT,
  status VARCHAR(50) DEFAULT 'direncanakan',
  created_by UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_rapat_tanggal ON rapat(tanggal);
CREATE INDEX idx_rapat_nomor ON rapat(nomor_rapat);
CREATE INDEX idx_rapat_kategori ON rapat(kategori_id);
CREATE INDEX idx_rapat_status ON rapat(status);

-- 5. TABLE PESERTA_RAPAT
-- =============================================
CREATE TABLE peserta_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rapat_id UUID NOT NULL REFERENCES rapat(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status_hadir status_hadir DEFAULT 'hadir',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(rapat_id, profile_id)
);

CREATE INDEX idx_peserta_rapat_rapat ON peserta_rapat(rapat_id);
CREATE INDEX idx_peserta_rapat_profile ON peserta_rapat(profile_id);

-- 6. TABLE AGENDA_RAPAT
-- =============================================
CREATE TABLE agenda_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rapat_id UUID NOT NULL REFERENCES rapat(id) ON DELETE CASCADE,
  judul VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  durasi_menit INT,
  urutan INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_agenda_rapat ON agenda_rapat(rapat_id);

-- 7. TABLE KEPUTUSAN_RAPAT
-- =============================================
CREATE TABLE keputusan_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rapat_id UUID NOT NULL REFERENCES rapat(id) ON DELETE CASCADE,
  nomor_urut INT NOT NULL,
  isi_keputusan TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_keputusan_rapat ON keputusan_rapat(rapat_id);

-- 8. TABLE TINDAK_LANJUT
-- =============================================
CREATE TABLE tindak_lanjut (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  keputusan_id UUID NOT NULL REFERENCES keputusan_rapat(id) ON DELETE CASCADE,
  judul VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  pic_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  unit_kerja_id UUID REFERENCES unit_kerja(id) ON DELETE RESTRICT,
  deadline DATE NOT NULL,
  prioritas_id UUID REFERENCES prioritas(id) ON DELETE RESTRICT,
  status_id UUID REFERENCES status(id) ON DELETE RESTRICT,
  progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  tanggal_mulai DATE,
  tanggal_selesai DATE,
  catatan TEXT,
  created_by UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tindak_lanjut_pic ON tindak_lanjut(pic_id);
CREATE INDEX idx_tindak_lanjut_status ON tindak_lanjut(status_id);
CREATE INDEX idx_tindak_lanjut_deadline ON tindak_lanjut(deadline);
CREATE INDEX idx_tindak_lanjut_prioritas ON tindak_lanjut(prioritas_id);
CREATE INDEX idx_tindak_lanjut_keputusan ON tindak_lanjut(keputusan_id);
CREATE INDEX idx_tindak_lanjut_unit ON tindak_lanjut(unit_kerja_id);

-- 9. TABLE TIMELINE_AKTIVITAS
-- =============================================
CREATE TABLE timeline_aktivitas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tindak_lanjut_id UUID REFERENCES tindak_lanjut(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  aksi VARCHAR(100) NOT NULL,
  keterangan TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_timeline_tindak_lanjut ON timeline_aktivitas(tindak_lanjut_id);
CREATE INDEX idx_timeline_user ON timeline_aktivitas(user_id);
CREATE INDEX idx_timeline_created ON timeline_aktivitas(created_at);

-- 10. TABLE KOMENTAR
-- =============================================
CREATE TABLE komentar (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tindak_lanjut_id UUID NOT NULL REFERENCES tindak_lanjut(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  parent_id UUID REFERENCES komentar(id) ON DELETE CASCADE,
  isi TEXT NOT NULL,
  mentions UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_komentar_tindak_lanjut ON komentar(tindak_lanjut_id);
CREATE INDEX idx_komentar_user ON komentar(user_id);
CREATE INDEX idx_komentar_parent ON komentar(parent_id);

-- 11. TABLE LAMPIRAN_RAPAT
-- =============================================
CREATE TABLE lampiran_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rapat_id UUID NOT NULL REFERENCES rapat(id) ON DELETE CASCADE,
  nama_file VARCHAR(255) NOT NULL,
  tipe_file VARCHAR(100) NOT NULL,
  ukuran_file INT NOT NULL,
  url TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lampiran_rapat ON lampiran_rapat(rapat_id);

-- 12. TABLE LAMPIRAN_TINDAK_LANJUT
-- =============================================
CREATE TABLE lampiran_tindak_lanjut (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tindak_lanjut_id UUID NOT NULL REFERENCES tindak_lanjut(id) ON DELETE CASCADE,
  nama_file VARCHAR(255) NOT NULL,
  tipe_file VARCHAR(100) NOT NULL,
  ukuran_file INT NOT NULL,
  url TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lampiran_tl ON lampiran_tindak_lanjut(tindak_lanjut_id);

-- 13. TABLE NOTIFIKASI
-- =============================================
CREATE TABLE notifikasi (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  judul VARCHAR(255) NOT NULL,
  pesan TEXT NOT NULL,
  tipe tipe_notifikasi NOT NULL,
  is_read BOOLEAN DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifikasi_user ON notifikasi(user_id);
CREATE INDEX idx_notifikasi_read ON notifikasi(is_read);
CREATE INDEX idx_notifikasi_created ON notifikasi(created_at);

-- 14. FUNCTIONS & TRIGGERS
-- =============================================

-- Auto update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_unit_kerja_updated_at
  BEFORE UPDATE ON unit_kerja FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_jabatan_updated_at
  BEFORE UPDATE ON jabatan FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_rapat_updated_at
  BEFORE UPDATE ON rapat FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_tindak_lanjut_updated_at
  BEFORE UPDATE ON tindak_lanjut FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function: Catat timeline otomatis
CREATE OR REPLACE FUNCTION catat_timeline()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO timeline_aktivitas (
    tindak_lanjut_id,
    user_id,
    aksi,
    keterangan,
    metadata
  ) VALUES (
    COALESCE(NEW.id, OLD.id),
    COALESCE(NEW.updated_by, NEW.created_by),
    CASE
      WHEN TG_OP = 'INSERT' THEN 'tugas_dibuat'
      WHEN TG_OP = 'UPDATE' THEN
        CASE
          WHEN NEW.progress != OLD.progress THEN 'progress_diperbarui'
          WHEN NEW.status_id != OLD.status_id THEN 'status_berubah'
          WHEN NEW.pic_id != OLD.pic_id THEN 'pic_ditentukan'
          ELSE 'data_diperbarui'
        END
      ELSE 'data_dihapus'
    END,
    CASE
      WHEN TG_OP = 'INSERT' THEN 'Tugas "' || NEW.judul || '" dibuat'
      WHEN TG_OP = 'UPDATE' AND NEW.progress != OLD.progress
        THEN 'Progress: ' || OLD.progress || '% → ' || NEW.progress || '%'
      WHEN TG_OP = 'UPDATE' AND NEW.status_id != OLD.status_id
        THEN 'Status berubah'
      ELSE 'Data diperbarui'
    END,
    jsonb_build_object(
      'old_data', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD)::jsonb ELSE NULL END,
      'new_data', row_to_json(NEW)::jsonb
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tindak_lanjut_timeline
  AFTER INSERT OR UPDATE ON tindak_lanjut
  FOR EACH ROW EXECUTE FUNCTION catat_timeline();

-- 15. ROW LEVEL SECURITY
-- =============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE unit_kerja ENABLE ROW LEVEL SECURITY;
ALTER TABLE jabatan ENABLE ROW LEVEL SECURITY;
ALTER TABLE kategori_rapat ENABLE ROW LEVEL SECURITY;
ALTER TABLE prioritas ENABLE ROW LEVEL SECURITY;
ALTER TABLE status ENABLE ROW LEVEL SECURITY;
ALTER TABLE rapat ENABLE ROW LEVEL SECURITY;
ALTER TABLE peserta_rapat ENABLE ROW LEVEL SECURITY;
ALTER TABLE agenda_rapat ENABLE ROW LEVEL SECURITY;
ALTER TABLE keputusan_rapat ENABLE ROW LEVEL SECURITY;
ALTER TABLE tindak_lanjut ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_aktivitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE komentar ENABLE ROW LEVEL SECURITY;
ALTER TABLE lampiran_rapat ENABLE ROW LEVEL SECURITY;
ALTER TABLE lampiran_tindak_lanjut ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifikasi ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user role
CREATE OR REPLACE FUNCTION get_current_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles policies
CREATE POLICY "Profiles select" ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Profiles insert" ON profiles FOR INSERT
  WITH CHECK (
    get_current_role() IN ('super_admin', 'admin')
    OR id = auth.uid()
  );

CREATE POLICY "Profiles update" ON profiles FOR UPDATE
  USING (
    get_current_role() IN ('super_admin', 'admin')
    OR id = auth.uid()
  );

CREATE POLICY "Profiles delete" ON profiles FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Master data policies (read for all, write for admin/super_admin)
CREATE POLICY "Master data select" ON unit_kerja FOR SELECT USING (true);
CREATE POLICY "Master data insert" ON unit_kerja FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Master data update" ON unit_kerja FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Master data delete" ON unit_kerja FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Same for jabatan, kategori_rapat, prioritas, status
CREATE POLICY "Jabatan select" ON jabatan FOR SELECT USING (true);
CREATE POLICY "Jabatan insert" ON jabatan FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Jabatan update" ON jabatan FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Jabatan delete" ON jabatan FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

CREATE POLICY "Kategori select" ON kategori_rapat FOR SELECT USING (true);
CREATE POLICY "Kategori insert" ON kategori_rapat FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Kategori update" ON kategori_rapat FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Kategori delete" ON kategori_rapat FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

CREATE POLICY "Prioritas select" ON prioritas FOR SELECT USING (true);
CREATE POLICY "Prioritas insert" ON prioritas FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Prioritas update" ON prioritas FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Prioritas delete" ON prioritas FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

CREATE POLICY "Status select" ON status FOR SELECT USING (true);
CREATE POLICY "Status insert" ON status FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Status update" ON status FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Status delete" ON status FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Rapat policies
CREATE POLICY "Rapat select" ON rapat FOR SELECT USING (true);
CREATE POLICY "Rapat insert" ON rapat FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Rapat update" ON rapat FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Rapat delete" ON rapat FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Tindak Lanjut policies (PIC can see their own, admin/super_admin all)
CREATE POLICY "Tindak lanjut select" ON tindak_lanjut FOR SELECT
  USING (
    get_current_role() IN ('super_admin', 'admin', 'pimpinan', 'viewer')
    OR pic_id = auth.uid()
  );

CREATE POLICY "Tindak lanjut insert" ON tindak_lanjut FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));

CREATE POLICY "Tindak lanjut update" ON tindak_lanjut FOR UPDATE
  USING (
    get_current_role() IN ('super_admin', 'admin')
    OR (pic_id = auth.uid() AND get_current_role() = 'pic')
  );

CREATE POLICY "Tindak lanjut delete" ON tindak_lanjut FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Notifikasi policies
CREATE POLICY "Notifikasi select" ON notifikasi FOR SELECT
  USING (user_id = auth.uid() OR get_current_role() IN ('super_admin', 'admin'));

CREATE POLICY "Notifikasi update" ON notifikasi FOR UPDATE
  USING (user_id = auth.uid() OR get_current_role() IN ('super_admin', 'admin'));

-- Komentar policies
CREATE POLICY "Komentar select" ON komentar FOR SELECT USING (true);
CREATE POLICY "Komentar insert" ON komentar FOR INSERT
  WITH CHECK (
    get_current_role() IN ('super_admin', 'admin', 'pimpinan', 'pic')
  );
CREATE POLICY "Komentar update" ON komentar FOR UPDATE
  USING (user_id = auth.uid() OR get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Komentar delete" ON komentar FOR DELETE
  USING (user_id = auth.uid() OR get_current_role() IN ('super_admin', 'admin'));

-- Timeline policies (read all, write only by trigger)
CREATE POLICY "Timeline select" ON timeline_aktivitas FOR SELECT USING (true);

-- Lampiran policies
CREATE POLICY "Lampiran select" ON lampiran_rapat FOR SELECT USING (true);
CREATE POLICY "Lampiran insert" ON lampiran_rapat FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Lampiran delete" ON lampiran_rapat FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

CREATE POLICY "Lampiran TL select" ON lampiran_tindak_lanjut FOR SELECT USING (true);
CREATE POLICY "Lampiran TL insert" ON lampiran_tindak_lanjut FOR INSERT
  WITH CHECK (
    get_current_role() IN ('super_admin', 'admin', 'pic')
  );
CREATE POLICY "Lampiran TL delete" ON lampiran_tindak_lanjut FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Peserta rapat policies
CREATE POLICY "Peserta select" ON peserta_rapat FOR SELECT USING (true);
CREATE POLICY "Peserta insert" ON peserta_rapat FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Peserta delete" ON peserta_rapat FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Agenda policies
CREATE POLICY "Agenda select" ON agenda_rapat FOR SELECT USING (true);
CREATE POLICY "Agenda insert" ON agenda_rapat FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Agenda update" ON agenda_rapat FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Agenda delete" ON agenda_rapat FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));

-- Keputusan policies
CREATE POLICY "Keputusan select" ON keputusan_rapat FOR SELECT USING (true);
CREATE POLICY "Keputusan insert" ON keputusan_rapat FOR INSERT
  WITH CHECK (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Keputusan update" ON keputusan_rapat FOR UPDATE
  USING (get_current_role() IN ('super_admin', 'admin'));
CREATE POLICY "Keputusan delete" ON keputusan_rapat FOR DELETE
  USING (get_current_role() IN ('super_admin', 'admin'));
```

### 7.2 Database Diagram (Mermaid)

```mermaid
erDiagram
    profiles ||--o{ rapat : "pimpinan"
    profiles ||--o{ rapat : "moderator"
    profiles ||--o{ rapat : "notulis"
    profiles ||--o{ peserta_rapat : ""
    profiles ||--o{ tindak_lanjut : "PIC"
    profiles ||--o{ komentar : ""
    profiles ||--o{ timeline_aktivitas : ""
    profiles ||--o{ notifikasi : ""
    profiles }o--|| unit_kerja : ""
    profiles }o--|| jabatan : ""

    unit_kerja ||--o{ profiles : ""
    unit_kerja ||--o{ tindak_lanjut : ""

    rapat ||--o{ agenda_rapat : ""
    rapat ||--o{ keputusan_rapat : ""
    rapat ||--o{ peserta_rapat : ""
    rapat ||--o{ lampiran_rapat : ""
    rapat }o--|| kategori_rapat : ""

    keputusan_rapat ||--o{ tindak_lanjut : ""

    tindak_lanjut ||--o{ timeline_aktivitas : ""
    tindak_lanjut ||--o{ komentar : ""
    tindak_lanjut ||--o{ lampiran_tindak_lanjut : ""
    tindak_lanjut }o--|| prioritas : ""
    tindak_lanjut }o--|| status : ""
```
