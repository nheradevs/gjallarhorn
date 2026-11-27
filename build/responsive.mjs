import puppeteer from 'puppeteer';
const sizes = [
  { name: 'iphone', w: 390, h: 844, dpr: 3 },
  { name: 'android', w: 360, h: 800, dpr: 2 },
  { name: 'ipad', w: 768, h: 1024, dpr: 2 },
  { name: 'laptop', w: 1280, h: 800, dpr: 1 }
];
const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=swiftshader'] });
for (const s of sizes) {
  const page = await browser.newPage();
  await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://127.0.0.1:8660/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.body.classList.contains('is-ready'), { timeout: 60000 }).catch(()=>errs.push('not ready'));
  await new Promise(r => setTimeout(r, 1500));
  const m = await page.evaluate(() => {
    const de = document.documentElement;
    const canvas = document.getElementById('scene');
    const r = canvas.getBoundingClientRect();
    const inner = document.querySelector('.panel-inner');
    const ir = inner.getBoundingClientRect();
    const h1 = document.querySelector('h1');
    return {
      scrollW: de.scrollWidth, clientW: de.clientWidth,
      overflowX: de.scrollWidth > de.clientWidth + 1,
      canvas: { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) },
      panel: { top: Math.round(ir.top), h: Math.round(ir.height), opacity: getComputedStyle(inner).opacity },
      h1Size: getComputedStyle(h1).fontSize,
      cueVisible: getComputedStyle(document.querySelector('.scroll-cue')).display !== 'none'
    };
  });
  await page.screenshot({ path: `/tmp/r-${s.name}.png` });
  await page.evaluate(() => { const mx = document.documentElement.scrollHeight - innerHeight; scrollTo(0, mx * 0.38); });
  await new Promise(r => setTimeout(r, 1600));
  await page.screenshot({ path: `/tmp/r-${s.name}-mid.png` });
  console.log(s.name, JSON.stringify(m), errs.length ? 'ERR ' + errs.join('|') : 'ok');
  await page.close();
}
await browser.close();
