-- Daftar OPD (Unit Kerja) untuk dropdown Notulis pada form rapat
INSERT INTO public.unit_kerja (nama, kode)
SELECT v.nama, v.kode
FROM (VALUES
  ('Asisten III', 'OPD-01'),
  ('Dinas Pekerjaan Umum dan Penataan Ruang', 'OPD-02'),
  ('Dinas Perumahan Rakyat dan Kawasan Permukiman', 'OPD-03'),
  ('Dinas Perikanan', 'OPD-04'),
  ('Dinas Perhubungan', 'OPD-05'),
  ('Dinas Lingkungan Hidup dan Persampahan', 'OPD-06'),
  ('Dinas Pertanian dan Ketahanan Pangan', 'OPD-07'),
  ('Bagian Komunikasi Pimpinan dan Protokol', 'OPD-08'),
  ('Bagian Tata Usaha Pimpinan', 'OPD-09'),
  ('Bagian Pengadaan Barang dan Jasa', 'OPD-10'),
  ('Satuan Polisi Pamong Praja', 'OPD-11'),
  ('Dinas Pemadam Kebakaran dan Penyelamatan', 'OPD-12'),
  ('Bagian Administrasi Pembangunan', 'OPD-13')
) AS v(nama, kode)
WHERE NOT EXISTS (SELECT 1 FROM public.unit_kerja u WHERE u.nama = v.nama);

-- Notulis rapat menjadi pilihan OPD (Unit Kerja), menggantikan profil
ALTER TABLE public.rapat DROP COLUMN IF EXISTS notulis_id;
ALTER TABLE public.rapat ADD COLUMN notulis_opd_id UUID REFERENCES public.unit_kerja(id) ON DELETE SET NULL;
