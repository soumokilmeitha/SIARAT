-- Anggota Komisi (untuk dropdown moderator di form rapat)
INSERT INTO public.jabatan (nama, deskripsi)
SELECT v.nama, v.deskripsi
FROM (VALUES
  ('Anggota Komisi', 'Anggota Komisi III DPRD Kota Ambon')
) AS v(nama, deskripsi)
WHERE NOT EXISTS (SELECT 1 FROM public.jabatan j WHERE j.nama = v.nama);

-- anggota 1
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000010', 'authenticated', 'authenticated', 'anggota1@siarat.app', '$2a$10$3zUDjIEAJIF0zL8x96GLwuMvTKKjTIjM9x1kfHlLvOb43.MEvlL5m', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Morits Librecht Tamaela, S.E"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota1@siarat.app');

-- anggota 2
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000011', 'authenticated', 'authenticated', 'anggota2@siarat.app', '$2a$10$RekgqUb/6XUgPa9F66XOdue54.ZA2B0BkuxzM97n.Z2w46A24wQn6', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Lucky Leonard Upulatu Nikyjuluw, S.Pi., M.Si"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota2@siarat.app');

-- anggota 3
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000012', 'authenticated', 'authenticated', 'anggota3@siarat.app', '$2a$10$88eY9JkEgTaTRzYgbfLYa.f5T2RocMyqIaa2JgNd7dRl3DL0jV75u', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Swenly Hursepunny, A.Md"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota3@siarat.app');

-- anggota 4
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000013', 'authenticated', 'authenticated', 'anggota4@siarat.app', '$2a$10$WDNqQ44wsTrEtSny5eOABOzfIqSxOP7.5Gb7KDFcan7E3Y8UcbVNS', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Aditya Sahuburua, S.H., M.H"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota4@siarat.app');

-- anggota 5
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000014', 'authenticated', 'authenticated', 'anggota5@siarat.app', '$2a$10$.NADLNXCE706xU/u2qetreJXlJ1Xiav7k4g7HsrX3fPKXAcrGXd9e', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Femri Tuwanakotta, S.Kom., M.H"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota5@siarat.app');

-- anggota 6
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000015', 'authenticated', 'authenticated', 'anggota6@siarat.app', '$2a$10$eY7.kMjcxs3zsZt25nkeLuhPEiZFIVDERuZKbyTj6BhoMkp5KjTEC', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Valentino Jones Amahorseja, S.E., M.M"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota6@siarat.app');

-- anggota 7
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000016', 'authenticated', 'authenticated', 'anggota7@siarat.app', '$2a$10$w0I6q5F7No1tY7RPP0iy/e7rAzJfeOwOD1xPUIcBYcUsajPReFxjO', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Andi Rahman"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota7@siarat.app');

-- anggota 8
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000017', 'authenticated', 'authenticated', 'anggota8@siarat.app', '$2a$10$PPfsUNj6NzMLNwlLsncFcOGMnkdzV22MSFysLV1iE3AuQfUKJ5Vh2', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Hadi Mairuhu"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota8@siarat.app');

-- anggota 9
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
SELECT '00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000018', 'authenticated', 'authenticated', 'anggota9@siarat.app', '$2a$10$mLc5.ZNwr59g8ITlNUAGNuKd8QGo8995BF6QXLV9jk5J9dMSoeTny', NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Nathan Palonda, S.H., M.H"}', NOW(), NOW(), '', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'anggota9@siarat.app');

-- Set jabatan Anggota Komisi (role tetap viewer via trigger handle_new_user)
UPDATE public.profiles SET jabatan_id = (SELECT id FROM public.jabatan WHERE nama = 'Anggota Komisi') WHERE email IN ('anggota1@siarat.app','anggota2@siarat.app','anggota3@siarat.app','anggota4@siarat.app','anggota5@siarat.app','anggota6@siarat.app','anggota7@siarat.app','anggota8@siarat.app','anggota9@siarat.app');
