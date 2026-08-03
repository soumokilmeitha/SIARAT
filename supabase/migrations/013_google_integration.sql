-- =============================================
-- SIARAT - Google Workspace Integration
-- Kolom folder Drive, dokumen Google, daftar dokumen rapat,
-- dan tabel pengaturan aplikasi (konfigurasi runtime)
-- =============================================

-- 1. Kolom integrasi Google pada tabel rapat
ALTER TABLE public.rapat ADD COLUMN IF NOT EXISTS drive_folder_id TEXT;
ALTER TABLE public.rapat ADD COLUMN IF NOT EXISTS google_doc_id TEXT;
ALTER TABLE public.rapat ADD COLUMN IF NOT EXISTS google_doc_url TEXT;

CREATE INDEX IF NOT EXISTS idx_rapat_drive_folder ON public.rapat(drive_folder_id);

-- 2. Tabel dokumen rapat (satu rapat bisa punya banyak dokumen Google)
CREATE TABLE IF NOT EXISTS public.rapat_dokumen (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rapat_id UUID NOT NULL REFERENCES public.rapat(id) ON DELETE CASCADE,
  nama_dokumen VARCHAR(255) NOT NULL,
  jenis_dokumen VARCHAR(50) NOT NULL DEFAULT 'undangan',
  google_doc_id TEXT NOT NULL,
  google_doc_url TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rapat_dokumen_rapat ON public.rapat_dokumen(rapat_id);

DROP TRIGGER IF EXISTS trg_rapat_dokumen_updated_at ON public.rapat_dokumen;
CREATE TRIGGER trg_rapat_dokumen_updated_at
  BEFORE UPDATE ON public.rapat_dokumen
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 3. Tabel pengaturan aplikasi (konfigurasi Google Workspace tanpa hardcode)
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. RLS
ALTER TABLE public.rapat_dokumen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- rapat_dokumen: baca semua authenticated, tulis admin/super_admin
CREATE POLICY "rapat_dokumen_select" ON public.rapat_dokumen
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "rapat_dokumen_insert" ON public.rapat_dokumen
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
  );
CREATE POLICY "rapat_dokumen_update" ON public.rapat_dokumen
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
  );
CREATE POLICY "rapat_dokumen_delete" ON public.rapat_dokumen
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

-- app_settings: baca semua authenticated, tulis hanya super_admin
CREATE POLICY "app_settings_select" ON public.app_settings
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "app_settings_insert" ON public.app_settings
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
  );
CREATE POLICY "app_settings_update" ON public.app_settings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
  );
CREATE POLICY "app_settings_delete" ON public.app_settings
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
  );
