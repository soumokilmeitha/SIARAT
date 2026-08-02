import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(__dirname, 'screenshots');

import { mkdirSync } from 'fs';
mkdirSync(outputDir, { recursive: true });

const BASE = 'http://localhost:3000';

async function shot(page, name, url) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(outputDir, `${name}.png`), fullPage: true });
    console.log(`✓ ${name}.png`);
  } catch (err) {
    console.log(`✗ ${name}.png - ${err.message}`);
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  // 1. Login page
  await shot(page, '01-login', BASE + '/login');

  // 2. Forgot password
  await shot(page, '02-forgot-password', BASE + '/forgot-password');

  // 3. Reset password
  await shot(page, '03-reset-password', BASE + '/reset-password');

  // 4. 404 page
  await shot(page, '04-404', BASE + '/nonexistent');

  // 5. Forbidden page
  await shot(page, '05-forbidden', BASE + '/forbidden');

  // Try to capture dashboard by injecting mock auth
  // Since we can't connect to Supabase, we'll capture what we can

  await browser.close();
  console.log('\nScreenshots saved to:', outputDir);
}

run().catch(console.error);
