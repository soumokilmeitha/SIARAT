import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const envPath = join(__dirname, '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnv();

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('ERROR: SUPABASE_URL (via .env) dan SUPABASE_SERVICE_ROLE_KEY (environment variable) wajib diisi.');
  console.error('CONTOH: $env:SUPABASE_SERVICE_ROLE_KEY="<service_role_key_baru>" ; node seed-final.mjs');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const users = [
  { email: 'admin@sirat.app', password: 'Admin123!', nama: 'Administrator', role: 'super_admin' },
  { email: 'pimpinan@sirat.app', password: 'Pimpinan123!', nama: 'Pimpinan', role: 'pimpinan' },
  { email: 'pic@sirat.app', password: 'Pic123!', nama: 'Staff PIC', role: 'pic' },
  { email: 'viewer@sirat.app', password: 'Viewer123!', nama: 'Viewer', role: 'viewer' },
];

async function seed() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║    SIARAT - Seed Users via Admin API         ║');
  console.log('╚══════════════════════════════════════════════╝\n');

  for (const u of users) {
    try {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id, email, role')
        .eq('email', u.email)
        .maybeSingle();

      if (existing) {
        const { error: updateErr } = await supabase
          .from('profiles')
          .update({ role: u.role, nama: u.nama, is_active: true })
          .eq('id', existing.id);

        if (updateErr) throw updateErr;
        console.log(`✓ ${u.email} → Role updated to ${u.role}`);
      } else {
        const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
          email: u.email,
          password: u.password,
          email_confirm: true,
          user_metadata: { nama: u.nama },
        });

        if (createErr) throw createErr;

        if (newUser?.user) {
          const { error: profileErr } = await supabase
            .from('profiles')
            .update({ role: u.role, nama: u.nama, is_active: true })
            .eq('id', newUser.user.id);

          if (profileErr) throw profileErr;
          console.log(`✓ ${u.email} created → Role: ${u.role}`);
        }
      }
    } catch (err) {
      console.log(`✗ ${u.email}: ${err.message}`);
    }
  }

  console.log('\n┌────────────────────────────────────────────────┐');
  console.log('│  Akun siap digunakan!                         │');
  console.log('│  admin@sirat.app     / Admin123!              │');
  console.log('│  pimpinan@sirat.app  / Pimpinan123!           │');
  console.log('│  pic@sirat.app       / Pic123!                │');
  console.log('│  viewer@sirat.app    / Viewer123!             │');
  console.log('└────────────────────────────────────────────────┘');
}

seed().catch(console.error);
