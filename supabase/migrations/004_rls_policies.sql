-- =============================================
-- RLS Policies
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

-- Helper: check if user has a role
CREATE OR REPLACE FUNCTION auth.has_role(required_role user_role)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role >= required_role::text::user_role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- PROFILES
-- =============================================
-- Everyone can read profiles
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
-- Users can update their own profile; super_admin can update any
CREATE POLICY "profiles_update" ON profiles FOR UPDATE
  USING (auth.uid() = id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin'))
  WITH CHECK (auth.uid() = id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin'));

-- =============================================
-- MASTER DATA (unit_kerja, jabatan, kategori_rapat, prioritas, status)
-- =============================================
-- All authenticated users can read master data
CREATE POLICY "master_select" ON unit_kerja FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "master_select" ON jabatan FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "master_select" ON kategori_rapat FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "master_select" ON prioritas FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "master_select" ON status FOR SELECT USING (auth.role() = 'authenticated');

-- Only admin/super_admin can insert/update/delete master data
CREATE POLICY "master_insert" ON unit_kerja FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_update" ON unit_kerja FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_delete" ON unit_kerja FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "master_insert" ON jabatan FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_update" ON jabatan FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_delete" ON jabatan FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "master_insert" ON kategori_rapat FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_update" ON kategori_rapat FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_delete" ON kategori_rapat FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- prioritas and status are read-only (inserted by seed)
CREATE POLICY "master_insert" ON prioritas FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_update" ON prioritas FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_delete" ON prioritas FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "master_insert" ON status FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_update" ON status FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "master_delete" ON status FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- =============================================
-- RAPAT
-- =============================================
-- All authenticated users can read rapat
CREATE POLICY "rapat_select" ON rapat FOR SELECT USING (auth.role() = 'authenticated');

-- Only admin/super_admin can insert/update/delete rapat
CREATE POLICY "rapat_insert" ON rapat FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_update" ON rapat FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_delete" ON rapat FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- PESERTA_RAPAT
CREATE POLICY "peserta_select" ON peserta_rapat FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "peserta_insert" ON peserta_rapat FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "peserta_update" ON peserta_rapat FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "peserta_delete" ON peserta_rapat FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- AGENDA_RAPAT
CREATE POLICY "agenda_select" ON agenda_rapat FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "agenda_insert" ON agenda_rapat FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "agenda_update" ON agenda_rapat FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "agenda_delete" ON agenda_rapat FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- KEPUTUSAN_RAPAT
CREATE POLICY "keputusan_select" ON keputusan_rapat FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "keputusan_insert" ON keputusan_rapat FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "keputusan_update" ON keputusan_rapat FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "keputusan_delete" ON keputusan_rapat FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- =============================================
-- TINDAK_LANJUT
-- =============================================
-- All authenticated users can read
CREATE POLICY "tl_select" ON tindak_lanjut FOR SELECT USING (auth.role() = 'authenticated');

-- Admin/super_admin can insert/update/delete; PIC can update their own tasks
CREATE POLICY "tl_insert" ON tindak_lanjut FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "tl_update" ON tindak_lanjut FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
    OR pic_id = auth.uid()
    OR created_by = auth.uid()
  );

CREATE POLICY "tl_delete" ON tindak_lanjut FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- =============================================
-- TIMELINE_AKTIVITAS
-- =============================================
CREATE POLICY "timeline_select" ON timeline_aktivitas FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "timeline_insert" ON timeline_aktivitas FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "timeline_delete" ON timeline_aktivitas FOR DELETE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- =============================================
-- KOMENTAR
-- =============================================
CREATE POLICY "komentar_select" ON komentar FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "komentar_insert" ON komentar FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "komentar_update" ON komentar FOR UPDATE
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "komentar_delete" ON komentar FOR DELETE
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- =============================================
-- LAMPIRAN
-- =============================================
CREATE POLICY "lampiran_rapat_select" ON lampiran_rapat FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "lampiran_rapat_insert" ON lampiran_rapat FOR INSERT
  WITH CHECK (auth.uid() = created_by);
CREATE POLICY "lampiran_rapat_delete" ON lampiran_rapat FOR DELETE
  USING (auth.uid() = created_by OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "lampiran_tl_select" ON lampiran_tindak_lanjut FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "lampiran_tl_insert" ON lampiran_tindak_lanjut FOR INSERT
  WITH CHECK (auth.uid() = created_by);
CREATE POLICY "lampiran_tl_delete" ON lampiran_tindak_lanjut FOR DELETE
  USING (auth.uid() = created_by OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

-- =============================================
-- NOTIFIKASI
-- =============================================
-- Users can only see their own notifications
CREATE POLICY "notifikasi_select" ON notifikasi FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "notifikasi_update" ON notifikasi FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "notifikasi_insert" ON notifikasi FOR INSERT
  WITH CHECK (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "notifikasi_delete" ON notifikasi FOR DELETE
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
