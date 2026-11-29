// usage: node scripts/shot.mjs <room|all|intro> [mobile|desktop] [extra query]
import puppeteer from 'puppeteer-core';
const [,, which = '0', mode = 'mobile', extra = ''] = process.argv;
const url = process.env.URL || 'http://localhost:5173/';
const vp = mode === 'desktop' ? { width: 1440, height: 900, deviceScaleFactor: 1 } : { width: +(process.env.W || 390), height: +(process.env.H || 844), deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const browser = await puppeteer.launch({ executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport(vp);
const errs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
page.on('pageerror', (e) => errs.push('PAGEERR ' + e.message));
const rooms = which === 'all' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : which === 'intro' ? ['intro'] : which.split(',').map(Number);
for (const r of rooms) {
  const q = r === 'intro' ? '?shot' : `?shot&nointro&room=${r}${extra}`;
  await page.goto(url + q, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true', { timeout: 60000 }).catch(() => errs.push('not ready'));
  await new Promise((res) => setTimeout(res, 2500));
  const info = await page.evaluate(() => (window.__info ? window.__info() : null));
  if (info) console.log('room', r, JSON.stringify(info));
  await page.screenshot({ path: `shots/${mode}-${r}.jpg`, quality: 82 });
}
console.log(errs.slice(0, 15).join('\n') || 'no errors');
await browser.close();
