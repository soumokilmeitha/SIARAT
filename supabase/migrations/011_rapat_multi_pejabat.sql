-- Pimpinan rapat: banyak-ke-banyak (Pimpinan, Anggota Komisi, Daftar OPD)
CREATE TABLE IF NOT EXISTS public.rapat_pimpinan (
  rapat_id UUID NOT NULL REFERENCES public.rapat(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  PRIMARY KEY (rapat_id, profile_id)
);

CREATE TABLE IF NOT EXISTS public.rapat_anggota (
  rapat_id UUID NOT NULL REFERENCES public.rapat(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  PRIMARY KEY (rapat_id, profile_id)
);

CREATE TABLE IF NOT EXISTS public.rapat_opd (
  rapat_id UUID NOT NULL REFERENCES public.rapat(id) ON DELETE CASCADE,
  unit_kerja_id UUID NOT NULL REFERENCES public.unit_kerja(id) ON DELETE RESTRICT,
  PRIMARY KEY (rapat_id, unit_kerja_id)
);

-- Hapus kolom single-select lama
ALTER TABLE public.rapat DROP COLUMN IF EXISTS pimpinan_id;
ALTER TABLE public.rapat DROP COLUMN IF EXISTS moderator_id;
ALTER TABLE public.rapat DROP COLUMN IF EXISTS notulis_opd_id;

-- RLS
ALTER TABLE public.rapat_pimpinan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rapat_anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rapat_opd ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rapat_pimpinan_select" ON public.rapat_pimpinan FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "rapat_pimpinan_insert" ON public.rapat_pimpinan FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_pimpinan_update" ON public.rapat_pimpinan FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_pimpinan_delete" ON public.rapat_pimpinan FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "rapat_anggota_select" ON public.rapat_anggota FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "rapat_anggota_insert" ON public.rapat_anggota FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_anggota_update" ON public.rapat_anggota FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_anggota_delete" ON public.rapat_anggota FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));

CREATE POLICY "rapat_opd_select" ON public.rapat_opd FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "rapat_opd_insert" ON public.rapat_opd FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_opd_update" ON public.rapat_opd FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
CREATE POLICY "rapat_opd_delete" ON public.rapat_opd FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin')));
