import puppeteer from 'puppeteer';
const b = await puppeteer.launch({headless:'shell',args:['--no-sandbox','--enable-unsafe-swiftshader']});
for (const [name, w, h, url] of [['desk-en',1440,900,'http://127.0.0.1:8660/'],['desk-es',1440,900,'http://127.0.0.1:8660/es/'],['mob-en',390,844,'http://127.0.0.1:8660/']]) {
  const p = await b.newPage();
  await p.setViewport({width:w,height:h});
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.body.classList.contains('is-ready'),{timeout:60000}).catch(()=>{});
  await p.evaluate(()=>scrollTo(0, document.documentElement.scrollHeight));
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:`/tmp/b-${name}.png`});
  await p.close();
}
await b.close();
