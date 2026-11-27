import puppeteer from 'puppeteer';
const b = await puppeteer.launch({headless:'shell',args:['--no-sandbox','--enable-unsafe-swiftshader']});
for (const w of [360, 390, 768]) {
  const p = await b.newPage();
  await p.setViewport({width:w, height:844});
  await p.goto('http://127.0.0.1:8660/es/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.body.classList.contains('is-ready'),{timeout:60000}).catch(()=>{});
  await new Promise(r=>setTimeout(r,1200));
  const m = await p.evaluate(()=>({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    lang: document.documentElement.lang,
    h1: document.querySelectorAll('h1').length,
    h2: document.querySelectorAll('h2').length,
    masthead: getComputedStyle(document.querySelector('.masthead')).opacity
  }));
  console.log(w, JSON.stringify(m));
  await p.close();
}
await b.close();
