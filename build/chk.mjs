import puppeteer from 'puppeteer';
const b = await puppeteer.launch({headless:'shell',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const p = await b.newPage();
await p.setViewport({width:390,height:844});
await p.goto('http://127.0.0.1:8660/',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>document.body.classList.contains('is-ready'),{timeout:60000}).catch(()=>{});
await p.evaluate(()=>scrollTo(0, innerHeight*1.4));
await new Promise(r=>setTimeout(r,1200));
console.log(await p.evaluate(()=>{
  const m=document.querySelector('.masthead');
  const cs=getComputedStyle(m);
  return {bodyClass:document.body.className, opacity:cs.opacity, position:cs.position, zIndex:cs.zIndex};
}));
await b.close();
