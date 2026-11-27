import puppeteer from 'puppeteer';
const url = process.argv[2];
const out = process.argv[3];
const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('requestfailed', r => errors.push('reqfail: ' + r.url()));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.body.classList.contains('is-ready'), { timeout: 60000 }).catch(()=>errors.push('not ready'));
const audit = await page.evaluate(() => {
  const lum = (c) => {
    const [r,g,b] = c.match(/\d+(\.\d+)?/g).slice(0,3).map(Number).map(v => v/255)
      .map(v => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));
    return 0.2126*r + 0.7152*g + 0.0722*b;
  };
  const bg = getComputedStyle(document.body).backgroundColor;
  const heads = [...document.querySelectorAll('h1,h2,h3')].map(h => ({
    tag: h.tagName, size: getComputedStyle(h).fontSize, text: (h.textContent||'').trim().slice(0,34)
  }));
  const texts = [...document.querySelectorAll('p, li, .caption, .subtitle, .kicker, .lead, .demo')]
    .filter(el => el.textContent.trim().length > 2)
    .map(el => {
      const cs = getComputedStyle(el);
      const fg = cs.color, size = parseFloat(cs.fontSize);
      const l1 = lum(fg), l2 = lum(bg);
      const cr = (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
      return { size, color: fg, cr: Math.round(cr*100)/100, cls: el.className || el.tagName };
    });
  const worst = texts.sort((a,b)=>a.cr-b.cr).slice(0,4);
  const belowAA = texts.filter(t => t.cr < 4.5);
  const tiny = texts.filter(t => t.size < 14);
  return {
    lang: document.documentElement.lang,
    h1: heads.filter(h=>h.tag==='H1').length,
    h2: heads.filter(h=>h.tag==='H2').length,
    heads,
    worst, belowAA: belowAA.length, tinyText: tiny.length
  };
});
await page.evaluate(() => scrollTo(0,0)); await new Promise(r=>setTimeout(r,1800));
await page.screenshot({ path: `/tmp/${out}-hero.png` });
await page.evaluate(() => { const m = document.documentElement.scrollHeight - innerHeight; scrollTo(0, m*0.38); });
await new Promise(r=>setTimeout(r,1800));
await page.screenshot({ path: `/tmp/${out}-mid.png` });
console.log(JSON.stringify({ url, errors, audit }, null, 1));
await browser.close();
