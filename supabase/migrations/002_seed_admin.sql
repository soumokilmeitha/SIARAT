-- =============================================
-- SEED: Admin & User Default
-- Run this AFTER 001_initial_schema.sql
-- =============================================

-- Create users via auth.users (trigger otomatis buat profiles dengan role 'viewer')
-- Lalu kita UPDATE role-nya

DO $$
DECLARE
  v_admin_id UUID;
  v_pimpinan_id UUID;
  v_pic_id UUID;
  v_viewer_id UUID;
BEGIN

  -- 1. ADMIN (super_admin)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@siarat.app') THEN
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'admin@siarat.app', crypt('Admin123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Administrator"}', NOW(), NOW(), '', '', '', '')
    RETURNING id INTO v_admin_id;

    UPDATE public.profiles SET role = 'super_admin', nama = 'Administrator', is_active = true WHERE id = v_admin_id;
    RAISE NOTICE 'Admin created: admin@siarat.app';
  ELSE
    UPDATE public.profiles SET role = 'super_admin', nama = 'Administrator', is_active = true WHERE email = 'admin@siarat.app';
    RAISE NOTICE 'Admin updated: admin@siarat.app';
  END IF;

  -- 2. PIMPINAN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'pimpinan@siarat.app') THEN
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'pimpinan@siarat.app', crypt('Pimpinan123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Pimpinan"}', NOW(), NOW(), '', '', '', '')
    RETURNING id INTO v_pimpinan_id;

    UPDATE public.profiles SET role = 'pimpinan', nama = 'Pimpinan', is_active = true WHERE id = v_pimpinan_id;
    RAISE NOTICE 'Pimpinan created: pimpinan@siarat.app';
  ELSE
    UPDATE public.profiles SET role = 'pimpinan', nama = 'Pimpinan', is_active = true WHERE email = 'pimpinan@siarat.app';
    RAISE NOTICE 'Pimpinan updated: pimpinan@siarat.app';
  END IF;

  -- 3. PIC
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'pic@siarat.app') THEN
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'pic@siarat.app', crypt('Pic123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Staff PIC"}', NOW(), NOW(), '', '', '', '')
    RETURNING id INTO v_pic_id;

    UPDATE public.profiles SET role = 'pic', nama = 'Staff PIC', is_active = true WHERE id = v_pic_id;
    RAISE NOTICE 'PIC created: pic@siarat.app';
  ELSE
    UPDATE public.profiles SET role = 'pic', nama = 'Staff PIC', is_active = true WHERE email = 'pic@siarat.app';
    RAISE NOTICE 'PIC updated: pic@siarat.app';
  END IF;

  -- 4. VIEWER
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'viewer@siarat.app') THEN
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'viewer@siarat.app', crypt('Viewer123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"nama":"Viewer"}', NOW(), NOW(), '', '', '', '')
    RETURNING id INTO v_viewer_id;

    UPDATE public.profiles SET role = 'viewer', nama = 'Viewer', is_active = true WHERE id = v_viewer_id;
    RAISE NOTICE 'Viewer created: viewer@siarat.app';
  ELSE
    UPDATE public.profiles SET role = 'viewer', nama = 'Viewer', is_active = true WHERE email = 'viewer@siarat.app';
    RAISE NOTICE 'Viewer updated: viewer@siarat.app';
  END IF;

END $$;
