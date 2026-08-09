const { chromium } = require('playwright')
const BASE = 'http://localhost:3000'
const RAPAT_ID = 'bf43ed8a-b27f-4bf6-9293-4994e2ed03e8'

;(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') console.log('[console]', msg.type(), msg.text().slice(0, 500))
  })
  page.on('response', (resp) => {
    if (resp.url().includes('/functions/v1/google')) {
      resp.text().then((t) => console.log('[edge]', resp.status(), t.slice(0, 300))).catch(() => {})
    }
  })

  try {
    await page.goto(BASE + '/login', { waitUntil: 'domcontentloaded' })
    await page.fill('#email', 'admin@siarat.app')
    await page.fill('#password', 'Admin123!')
    await page.click('button[type=submit]')
    await page.waitForURL(BASE + '/', { timeout: 20000 })

    await page.goto(BASE + '/rapat/' + RAPAT_ID, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(6000)
    const text = await page.evaluate(() => document.body.innerText)
    const start = text.indexOf('Dokumen Google Workspace')
    console.log('---CARD CONTEXT---')
    console.log(text.slice(Math.max(0, start - 200), start + 800))
    console.log('---END---')
  } catch (err) {
    console.log('ERROR', err.message)
  }
  await browser.close()
})()
