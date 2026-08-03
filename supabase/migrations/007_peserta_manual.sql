-- Peserta rapat dapat diisi manual (nama) dan/atau dari pengguna terdaftar (profile_id)
ALTER TABLE public.peserta_rapat
  ALTER COLUMN profile_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS nama VARCHAR(255),
  ADD COLUMN IF NOT EXISTS jabatan VARCHAR(255);

ALTER TABLE public.peserta_rapat
  DROP CONSTRAINT IF EXISTS peserta_rapat_rapat_id_profile_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS peserta_rapat_rapat_id_profile_id_key
  ON public.peserta_rapat (rapat_id, profile_id)
  WHERE profile_id IS NOT NULL;

ALTER TABLE public.peserta_rapat
  ADD CONSTRAINT peserta_rapat_identity_check
  CHECK (profile_id IS NOT NULL OR (nama IS NOT NULL AND nama <> ''));
