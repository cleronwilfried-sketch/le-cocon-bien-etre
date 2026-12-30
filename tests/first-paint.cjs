const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/www\.lecocon14\.com([^<]*)<\/loc>/g)].map(x=>x[1]).filter(x=>!x.includes('.')).concat(['/mentions-legales','/politique-confidentialite','/cookies','/conditions-generales']);
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let u=decodeURI(new URL(req.url,'http://127.0.0.1').pathname);if(u==='/api/contact'){res.writeHead(200,{'Content-Type':'application/json'});return res.end('{"enabled":false}')}let p=path.join(process.cwd(),u==='/'?'index.html':u.slice(1));if(!path.extname(p))p+='.html';if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403);return res.end()}fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{
browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const opts={viewport:{width:1366,height:768},reducedMotion:'reduce'};
const context=await browser.newContext(opts);
await context.addInitScript(()=>{localStorage.setItem('lecocon-consent-v2',JSON.stringify({analytics:false,maps:false,marketing:false,at:Date.now()}));localStorage.setItem('lecocon-lang','fr')});
let gate=null;
await context.route('**/*',async r=>{const url=r.request().url();if(/^https?:/.test(url)&&!url.startsWith(origin))return r.abort();if(gate&&r.request().resourceType()==='script')await gate;return r.continue()});
const page=await context.newPage();
const inspect=p=>p.evaluate(()=>{const root=document.querySelector('#app')||document.querySelector('main')||document.body; const norm=s=>s.replace(/\\s+/g,' ').trim();const rect=e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};return {tiles:root.querySelectorAll('.cocon-care-tile').length,old:root.querySelectorAll('.catalogue-grid > .catalogue-card').length,headings:[...root.querySelectorAll('h1,h2,h3')].filter(e=>!e.closest('[hidden]')).map(e=>norm(e.textContent)),footer:norm(document.querySelector('footer')?.textContent||''),tilePositions:[...root.querySelectorAll('.cocon-care-tile')].map(rect),header:rect(document.querySelector('header.nav')),mobileBook:rect(document.querySelector('#cocon-mobile-book')),footerLinks:[...document.querySelectorAll('footer a')].map(a=>a.getAttribute('href'))}});
// Homepage entrance begins with the stylesheet, never after JS hydration.
await page.emulateMedia({reducedMotion:'no-preference'});
let releaseHome;gate=new Promise(r=>releaseHome=r);
await page.goto(origin+'/',{waitUntil:'commit'});
try{
 const photo=page.locator('.hero-facade-photo');await photo.waitFor({state:'attached'});
 await page.waitForFunction(()=>[...document.styleSheets].some(x=>x.href?.includes('site-motion.css')));
 await page.waitForTimeout(100);
 assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationName),'cocon-facade-intro','Facade animation starts with the first paint, not when scripts arrive');
 await photo.evaluate(e=>window.firstFacade=e);
 releaseHome();gate=null;
 await page.waitForLoadState('load');await page.waitForTimeout(300);
 assert.ok(await photo.evaluate(e=>e===window.firstFacade),'Facade image must not be re-created');
 assert.equal(await photo.evaluate(e=>getComputedStyle(e).animationName),'cocon-facade-intro');
}finally{releaseHome();gate=null;}
await page.emulateMedia({reducedMotion:'reduce'});
const errors=[];
for(const [width,height] of [[1366,768],[390,844]]){
 await page.setViewportSize({width,height});
 for(const route of routes){
  // Gate external scripts only (CSS and HTML are delivered normally). This
  // precisely represents a slow script connection before enhancement.
  let unblock;gate=new Promise(r=>unblock=r);const nav=page.goto(origin+route,{waitUntil:'commit'});await nav;
  try{
   await page.locator('footer').waitFor({state:'attached',timeout:5000});
   await page.waitForFunction(()=>[...document.styleSheets].some(x=>x.href?.includes('site-first-paint.css')));
   await page.waitForTimeout(100);
   const before=await inspect(page);
   if(process.env.CAPTURE&&route==='/soins')await page.screenshot({path:process.env.CAPTURE+'/'+width+'-before.png',animations:'disabled'});
   unblock();gate=null;
   await page.waitForLoadState('load');await page.waitForTimeout(250);
   const after=await inspect(page);
   for(const key of ['tiles','old','headings','footer','footerLinks','header','tilePositions','mobileBook']){
    if(JSON.stringify(before[key])!==JSON.stringify(after[key]))errors.push([width,route,key,before[key],after[key]]);
   }
   if(route==='/soins'){
    assert.equal(before.tiles,10);assert.equal(before.old,0);assert.equal(await page.locator('.cocon-care-overlay').count(),10);
    if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+width+'-after.png',animations:'disabled'});
    await page.locator('.cocon-care-tile').first().click();assert.equal(await page.locator('.cocon-care-overlay:not([hidden])').count(),1);
    assert.ok(await page.locator('.cocon-care-overlay:not([hidden]) .catalogue-gift-cta[href="/cartes-cadeaux"]').count());
    assert.ok(await page.locator('.cocon-care-overlay:not([hidden]) a[href*="planity.com"]').count());
    await page.keyboard.press('Escape');assert.equal(await page.locator('.cocon-care-overlay:not([hidden])').count(),0);
    await page.locator('.cocon-care-filter').nth(1).click();assert.equal(await page.locator('.cocon-care-tile:not([hidden])').count(),1);
    await page.locator('.cocon-care-filter').first().click();assert.equal(await page.locator('.cocon-care-tile:not([hidden])').count(),10);
   }
   console.log(width,route,'checked');
  }finally{unblock();gate=null;}
 }
}
await page.goto(origin+'/contact-et-acces',{waitUntil:'load'});await page.locator('footer [data-cookie-settings]').click();assert.ok(await page.locator('#cocon-consent').isVisible());assert.equal(await page.locator('iframe[data-consent-map][src]').count(),0);
await page.goto(origin+'/soins',{waitUntil:'load'});await page.locator('#language').selectOption('en');await page.waitForFunction(()=>document.querySelector('.cocon-care-tile-title')?.textContent==='Head Spa'&&document.documentElement.lang==='en');assert.equal(await page.locator('.cocon-care-tile').count(),10);
assert.deepEqual(errors,[],'Old versions visible before initialization');
console.log('PASS 46 first-paint states, catalogue controls, consent and language');
}finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
