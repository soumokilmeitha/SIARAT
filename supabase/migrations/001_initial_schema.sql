-- =============================================
-- SIARAT - Sistem Informasi Administrasi Rapat - Complete Database Schema
-- Supabase PostgreSQL Migration
-- =============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ENUMS
CREATE TYPE user_role AS ENUM ('super_admin','admin','pimpinan','pic','viewer');
CREATE TYPE status_hadir AS ENUM ('hadir','tidak_hadir','izin');
CREATE TYPE tipe_notifikasi AS ENUM ('deadline_h7','deadline_h3','deadline_h1','deadline_h0','terlambat','tugas_baru','progress_update','komentar_baru','mention','approval','revisi','selesai');

-- TABLES
CREATE TABLE unit_kerja (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(255) NOT NULL,
  kode VARCHAR(50) UNIQUE NOT NULL,
  deskripsi TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE jabatan (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE kategori_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama VARCHAR(255) NOT NULL,
  warna VARCHAR(7) DEFAULT '#3B82F6',
  deskripsi TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

CREATE TABLE peserta_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rapat_id UUID NOT NULL REFERENCES rapat(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status_hadir status_hadir DEFAULT 'hadir',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(rapat_id, profile_id)
);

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

CREATE TABLE keputusan_rapat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rapat_id UUID NOT NULL REFERENCES rapat(id) ON DELETE CASCADE,
  nomor_urut INT NOT NULL,
  isi_keputusan TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

CREATE TABLE timeline_aktivitas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tindak_lanjut_id UUID REFERENCES tindak_lanjut(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  aksi VARCHAR(100) NOT NULL,
  keterangan TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- INDEXES
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_unit_kerja ON profiles(unit_kerja_id);
CREATE INDEX idx_rapat_tanggal ON rapat(tanggal);
CREATE INDEX idx_rapat_nomor ON rapat(nomor_rapat);
CREATE INDEX idx_rapat_kategori ON rapat(kategori_id);
CREATE INDEX idx_tindak_lanjut_pic ON tindak_lanjut(pic_id);
CREATE INDEX idx_tindak_lanjut_status ON tindak_lanjut(status_id);
CREATE INDEX idx_tindak_lanjut_deadline ON tindak_lanjut(deadline);
CREATE INDEX idx_tindak_lanjut_prioritas ON tindak_lanjut(prioritas_id);
CREATE INDEX idx_tindak_lanjut_keputusan ON tindak_lanjut(keputusan_id);
CREATE INDEX idx_timeline_created ON timeline_aktivitas(created_at);
CREATE INDEX idx_notifikasi_user ON notifikasi(user_id);
CREATE INDEX idx_notifikasi_read ON notifikasi(is_read);
CREATE INDEX idx_komentar_tindak_lanjut ON komentar(tindak_lanjut_id);
CREATE INDEX idx_lampiran_rapat ON lampiran_rapat(rapat_id);
CREATE INDEX idx_lampiran_tl ON lampiran_tindak_lanjut(tindak_lanjut_id);

-- TRIGGERS FOR updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_rapat_updated_at BEFORE UPDATE ON rapat FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_tindak_lanjut_updated_at BEFORE UPDATE ON tindak_lanjut FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_unit_kerja_updated_at BEFORE UPDATE ON unit_kerja FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_jabatan_updated_at BEFORE UPDATE ON jabatan FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- TIMELINE TRIGGER
CREATE OR REPLACE FUNCTION catat_timeline()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO timeline_aktivitas (tindak_lanjut_id, user_id, aksi, keterangan, metadata)
  VALUES (
    COALESCE(NEW.id, OLD.id),
    COALESCE(NEW.created_by, OLD.created_by),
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
        THEN 'Progress: ' || OLD.progress || '% -> ' || NEW.progress || '%'
      WHEN TG_OP = 'UPDATE' AND NEW.status_id != OLD.status_id THEN 'Status berubah'
      ELSE 'Data diperbarui'
    END,
    jsonb_build_object('old_data', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD)::jsonb ELSE NULL END, 'new_data', row_to_json(NEW)::jsonb)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tindak_lanjut_timeline
  AFTER INSERT OR UPDATE ON tindak_lanjut FOR EACH ROW EXECUTE FUNCTION catat_timeline();

-- NOTIFICATION FUNCTION FOR DEADLINE CHECK
CREATE OR REPLACE FUNCTION check_deadline_notifications()
RETURNS void AS $$
DECLARE
  tl RECORD;
  days_diff INT;
BEGIN
  FOR tl IN SELECT * FROM tindak_lanjut WHERE status_id NOT IN (SELECT id FROM status WHERE nama IN ('Selesai', 'Dibatalkan'))
  LOOP
    days_diff := (tl.deadline - CURRENT_DATE);
    
    IF days_diff = 7 THEN
      INSERT INTO notifikasi (user_id, judul, pesan, tipe, link)
      VALUES (tl.pic_id, 'Deadline H-7', 'Tugas "' || tl.judul || '" tersisa 7 hari lagi', 'deadline_h7', '/tindak-lanjut/' || tl.id);
    ELSIF days_diff = 3 THEN
      INSERT INTO notifikasi (user_id, judul, pesan, tipe, link)
      VALUES (tl.pic_id, 'Deadline H-3', 'Tugas "' || tl.judul || '" tersisa 3 hari lagi', 'deadline_h3', '/tindak-lanjut/' || tl.id);
    ELSIF days_diff = 1 THEN
      INSERT INTO notifikasi (user_id, judul, pesan, tipe, link)
      VALUES (tl.pic_id, 'Deadline H-1', 'Tugas "' || tl.judul || '" tersisa 1 hari lagi', 'deadline_h1', '/tindak-lanjut/' || tl.id);
    ELSIF days_diff = 0 THEN
      INSERT INTO notifikasi (user_id, judul, pesan, tipe, link)
      VALUES (tl.pic_id, 'Deadline Hari Ini', 'Tugas "' || tl.judul || '" deadline hari ini', 'deadline_h0', '/tindak-lanjut/' || tl.id);
    ELSIF days_diff < 0 THEN
      INSERT INTO notifikasi (user_id, judul, pesan, tipe, link)
      VALUES (tl.pic_id, 'Terlambat', 'Tugas "' || tl.judul || '" terlambat ' || ABS(days_diff) || ' hari', 'terlambat', '/tindak-lanjut/' || tl.id);
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- AUTO-CREATE PROFILE ON USER SIGNUP
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nama, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'nama', 'User'), 'viewer');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
