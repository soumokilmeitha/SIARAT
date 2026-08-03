-- Seed jenis rapat (kategori_rapat)
INSERT INTO public.kategori_rapat (nama, warna, deskripsi, is_active)
SELECT v.nama, v.warna, v.deskripsi, true
FROM (VALUES
  ('Rapat Dengar Pendapat (RDP)', '#EF4444', 'Rapat dengar pendapat dengan pihak terkait'),
  ('Rapat Internal', '#3B82F6', 'Rapat internal lingkungan Komisi III'),
  ('Rapat Kerja', '#F97316', 'Rapat kerja Komisi III'),
  ('Audiensi', '#8B5CF6', 'Pertemuan audiensi dengan tamu/pihak luar'),
  ('On The Spot', '#14B8A6', 'Peninjauan/pemeriksaan langsung ke lokasi'),
  ('Kunjungan Kerja', '#22C55E', 'Kunjungan kerja Komisi III'),
  ('Rapat Koordinasi', '#EAB308', 'Rapat koordinasi antar pihak/instansi')
) AS v(nama, warna, deskripsi)
WHERE NOT EXISTS (
  SELECT 1 FROM public.kategori_rapat k WHERE k.nama = v.nama
);
