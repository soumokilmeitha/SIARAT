-- =============================================
-- MIGRATION: Create Storage Buckets
-- Run AFTER 002_seed_admin.sql
-- =============================================

-- Create buckets if they don't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']),
  ('lampiran-rapat', 'lampiran-rapat', true, 10485760, NULL),
  ('lampiran-tindak-lanjut', 'lampiran-tindak-lanjut', true, 10485760, NULL)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to all buckets
CREATE POLICY "Public Read Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id IN ('avatars', 'lampiran-rapat', 'lampiran-tindak-lanjut'));

-- Allow authenticated users to upload to avatars bucket
CREATE POLICY "Authenticated Users Can Upload Avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to upload to lampiran-rapat
CREATE POLICY "Authenticated Users Can Upload Lampiran Rapat"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'lampiran-rapat'
);

-- Allow authenticated users to upload to lampiran-tindak-lanjut
CREATE POLICY "Authenticated Users Can Upload Lampiran Tindak Lanjut"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'lampiran-tindak-lanjut'
);

-- Allow users to update their own avatar
CREATE POLICY "Users Can Update Own Avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own files
CREATE POLICY "Users Can Delete Own Files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  (storage.foldername(name))[1] = auth.uid()::text
);
