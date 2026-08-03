import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';

const outputDir = path.join(process.cwd(), 'screenshots');
mkdirSync(outputDir, { recursive: true });

const BASE = 'http://localhost:3000';

async function shot(page, name, url, wait = 3000) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(outputDir, `${name}.png`), fullPage: true });
    console.log(`âœ“ ${name}.png`);
  } catch (err) {
    console.log(`âœ— ${name}.png - ${err.message}`);
  }
}

async function login(page) {
  await page.goto(BASE + '/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.fill('input[type="email"]', 'admin@siarat.app');
  await page.fill('input[type="password"]', 'Admin123!');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // Login first
  console.log('Logging in as admin...');
  await login(page);

  // Capture pages after login
  await shot(page, '10-dashboard', BASE + '/');
  await shot(page, '11-rapat-list', BASE + '/rapat');
  await shot(page, '12-rapat-baru', BASE + '/rapat/baru');
  await shot(page, '13-tindak-lanjut-list', BASE + '/tindak-lanjut');
  await shot(page, '14-timeline', BASE + '/timeline');
  await shot(page, '15-kalender', BASE + '/kalender');
  await shot(page, '16-laporan', BASE + '/laporan');
  await shot(page, '17-unit-kerja', BASE + '/master-data/unit-kerja');
  await shot(page, '18-jabatan', BASE + '/master-data/jabatan');
  await shot(page, '19-kategori-rapat', BASE + '/master-data/kategori-rapat');
  await shot(page, '20-prioritas-status', BASE + '/master-data/prioritas-status');
  await shot(page, '21-users', BASE + '/users');
  await shot(page, '22-pengaturan', BASE + '/pengaturan');
  await shot(page, '23-profile', BASE + '/pengaturan/profile');
  await shot(page, '24-change-password', BASE + '/pengaturan/change-password');
  await shot(page, '25-dokumen', BASE + '/dokumen');
  await shot(page, '26-agenda', BASE + '/agenda');
  await shot(page, '27-notulen', BASE + '/notulen');

  // Mobile dashboard
  await page.setViewportSize({ width: 375, height: 812 });
  await shot(page, '30-dashboard-mobile', BASE + '/');
  await page.setViewportSize({ width: 1440, height: 900 });

  // Dark mode
  await page.evaluate(() => {
    localStorage.setItem('theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.waitForTimeout(1000);
  await shot(page, '31-dashboard-dark', BASE + '/');
  await shot(page, '32-rapat-list-dark', BASE + '/rapat');

  await browser.close();
  console.log('\nâœ… Semua screenshot selesai!');
}

run().catch(console.error);
