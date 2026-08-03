-- Pimpinan Komisi III DPRD Kota Ambon
INSERT INTO public.jabatan (nama, deskripsi)
SELECT v.nama, v.deskripsi
FROM (VALUES
  ('Ketua', 'Pimpinan Komisi III'),
  ('Wakil Ketua', 'Wakil pimpinan Komisi III'),
  ('Sekretaris', 'Sekretaris Komisi III')
) AS v(nama, deskripsi)
WHERE NOT EXISTS (SELECT 1 FROM public.jabatan j WHERE j.nama = v.nama);

-- Hapus akun pimpinan generik (diganti 3 pimpinan asli)
DELETE FROM auth.users WHERE email = 'pimpinan@siarat.app';

-- Akun ketua
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'ketua@siarat.app', '$2a$10$PQs0eBTmJihO0XqbvBEN5eADS7cQD6qFzUsq5UbxMnSx.JiGjye.m', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Harry Putra Far Far, S.H"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'ketua@siarat.app');

-- Akun wakil ketua
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'wakil@siarat.app', '$2a$10$93eL3U912DOW.jxmADYsKerz8ttYu07Q5mZGfnRtEL9BfmddSo17m', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Gunawan Mochtar, S.E., M.Si"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'wakil@siarat.app');

-- Akun sekretaris
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'sekretaris@siarat.app', '$2a$10$qTjbGrmgtwO0NeLmdU9kEuyoS1/V4Z05jKRK.InuhlGOwmvCDof9G', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Ma''ad Patty, S.H., M.H"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'sekretaris@siarat.app');

-- Set role & jabatan
UPDATE public.profiles SET role = 'pimpinan', nama = 'Harry Putra Far Far, S.H', jabatan_id = (SELECT id FROM public.jabatan WHERE nama = 'Ketua'), is_active = true
WHERE email = 'ketua@siarat.app';
UPDATE public.profiles SET role = 'pimpinan', nama = 'Gunawan Mochtar, S.E., M.Si', jabatan_id = (SELECT id FROM public.jabatan WHERE nama = 'Wakil Ketua'), is_active = true
WHERE email = 'wakil@siarat.app';
UPDATE public.profiles SET role = 'pimpinan', nama = 'Ma''ad Patty, S.H., M.H', jabatan_id = (SELECT id FROM public.jabatan WHERE nama = 'Sekretaris'), is_active = true
WHERE email = 'sekretaris@siarat.app';
