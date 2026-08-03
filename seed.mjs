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
const ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !ANON_KEY) {
  console.error('ERROR: SUPABASE_URL dan SUPABASE_ANON_KEY wajib diisi (via .env atau environment variable).');
  process.exit(1);
}

console.log('â•”â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•—');
console.log('â•‘    SIARAT - Seed Admin User                  â•‘');
console.log('â•šâ•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•\n');

const supabase = createClient(SUPABASE_URL, ANON_KEY);

const users = [
  { email: 'admin@siarat.app', password: 'Admin123!', nama: 'Administrator', role: 'super_admin' },
  { email: 'pimpinan@siarat.app', password: 'Pimpinan123!', nama: 'Pimpinan', role: 'pimpinan' },
  { email: 'pic@siarat.app', password: 'Pic123!', nama: 'Staff PIC', role: 'pic' },
  { email: 'viewer@siarat.app', password: 'Viewer123!', nama: 'Viewer', role: 'viewer' },
];

async function seedViaSignUp() {
  console.log('Mencoba seed via Sign Up API...\n');

  for (const u of users) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: u.email,
        password: u.password,
        options: { data: { nama: u.nama } },
      });

      if (error) {
        console.log(`âœ— ${u.email}: ${error.message}`);
      } else {
        console.log(`âœ“ ${u.email}: User terdaftar`);

        if (data.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ role: u.role })
            .eq('id', data.user.id);

          if (profileError) {
            console.log(`  âš  Gagal update role: ${profileError.message}`);
          } else {
            console.log(`  âœ“ Role: ${u.role}`);
          }
        }
      }
    } catch (err) {
      console.log(`âœ— ${u.email}: ${err.message}`);
    }
  }
}

async function main() {
  console.log('â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”');
  console.log('â”‚  Cara seed yang disarankan:                    â”‚');
  console.log('â”‚  1. npx supabase db push  (jalankan migrasi)   â”‚');
  console.log('â”‚     migrasi 002_seed_admin.sql sudah membuat    â”‚');
  console.log('â”‚     user admin/pimpinan/pic/viewer otomatis    â”‚');
  console.log('â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜\n');

  await seedViaSignUp();
}

main().catch(console.error);
