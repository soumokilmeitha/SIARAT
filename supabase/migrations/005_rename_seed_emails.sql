-- Rename seed account emails from @sirat.app to @siarat.app
UPDATE auth.users
SET email = replace(email, '@sirat.app', '@siarat.app')
WHERE email LIKE '%@sirat.app';

UPDATE public.profiles
SET email = replace(email, '@sirat.app', '@siarat.app')
WHERE email LIKE '%@sirat.app';

DO $$
DECLARE u record;
BEGIN
  FOR u IN
    SELECT id FROM auth.users
    WHERE email IN ('admin@siarat.app', 'pimpinan@siarat.app', 'pic@siarat.app', 'viewer@siarat.app')
  LOOP
    UPDATE public.profiles
    SET email = (SELECT email FROM auth.users WHERE id = u.id)
    WHERE id = u.id;
  END LOOP;
END $$;
