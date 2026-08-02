import { chromium } from 'playwright';
import path from 'path';
import { mkdirSync } from 'fs';

const outputDir = path.join(process.cwd(), 'screenshots');
mkdirSync(outputDir, { recursive: true });

const BASE = 'http://localhost:3000';

async function shot(page, name, url, viewport) {
  try {
    await page.setViewportSize(viewport);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(outputDir, `${name}.png`), fullPage: true });
    console.log(`✓ ${name}.png (${viewport.width}x${viewport.height})`);
  } catch (err) {
    console.log(`✗ ${name}.png - ${err.message}`);
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // Desktop views
  await shot(page, '01-login-desktop', BASE + '/login', { width: 1440, height: 900 });
  await shot(page, '02-forgot-password', BASE + '/forgot-password', { width: 1440, height: 900 });
  await shot(page, '03-reset-password', BASE + '/reset-password', { width: 1440, height: 900 });
  await shot(page, '04-404', BASE + '/nonexistent', { width: 1440, height: 900 });
  await shot(page, '05-forbidden', BASE + '/forbidden', { width: 1440, height: 900 });

  // Mobile view
  await shot(page, '06-login-mobile', BASE + '/login', { width: 375, height: 812 });

  // Try dashboard (will redirect to login, but captures the redirect)
  await shot(page, '07-dashboard-redirect', BASE + '/', { width: 1440, height: 900 });

  // Dark mode login
  // Inject dark mode via localStorage
  await page.goto(BASE + '/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    localStorage.setItem('theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outputDir, '08-login-dark.png'), fullPage: true });
  console.log('✓ 08-login-dark.png');

  await browser.close();
  console.log('\nAll screenshots saved to:', outputDir);
}

run().catch(console.error);
