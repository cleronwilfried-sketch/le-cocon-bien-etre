const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/www\.lecocon14\.com([^<]*)<\/loc>/g)].map(x=>x[1]).filter(x=>!x.includes('.')).concat(['/mentions-legales','/politique-confidentialite','/cookies','/conditions-generales']);
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let u=decodeURI(new URL(req.url,'http://127.0.0.1').pathname);if(u==='/api/contact'){res.writeHead(200,{'Content-Type':'application/json'});return res.end('{"enabled":false}')}let p=path.join(process.cwd(),u==='/'?'index.html':u.slice(1));if(!path.extname(p))p+='.html';if(!p.startsWith(process.cwd()+path.sep)){res.writeHead(403);return res.end()}fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
 await ctx.route('**/*',r=>!/^https?:/.test(r.request().url())||r.request().url().startsWith(origin)?r.continue():r.abort());
 const page=await ctx.newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
 // Red: this was not installed on the current homepage.
 await page.waitForFunction(()=>document.documentElement.classList.contains('cocon-immersive'),{},{timeout:2000});
 assert.equal(await page.locator('link[href*="/site-motion.css"]').count(),1);
 assert.equal(await page.locator('script[src*="/site-motion.js"]').count(),1);
 const hero=page.locator('.hero-facade-photo');assert.equal(await hero.evaluate(e=>getComputedStyle(e).animationName),'cocon-facade-intro');
 await page.waitForTimeout(1000);
 // Compare visible labels exactly; changing motion must not change the service action.
 assert.ok(await page.getByText('Réserver sur Planity',{exact:false}).count());
 const first=page.locator('.home-care-families > a').first();
 await first.scrollIntoViewIfNeeded();await page.waitForTimeout(1000);
 assert.equal(await first.evaluate(e=>getComputedStyle(e).opacity),'1');
 // The inner pages must reveal off-screen text upwards, while leaving
 // every already-visible element at its actual position when loading.
 await page.setViewportSize({width:1366,height:768});
 await page.goto(origin+'/head-spa',{waitUntil:'load'});
 await page.waitForFunction(()=>document.documentElement.classList.contains('cocon-immersive'));
 const initiallyWaiting=page.locator('.cocon-motion-wait').first();
 assert.ok(await initiallyWaiting.count(),'an interior page has an off-screen reveal target');
 const handle=await initiallyWaiting.elementHandle();const initialOffset=await handle.evaluate(e=>getComputedStyle(e).translate);
 assert.notEqual(initialOffset,'none','off-screen text must start with a vertical offset');
 await handle.scrollIntoViewIfNeeded();
 await page.waitForTimeout(1000);
 assert.equal(await handle.evaluate(e=>getComputedStyle(e).translate),'none','revealed text rests at normal position');
 assert.equal(await handle.evaluate(e=>getComputedStyle(e).opacity),'1','revealed text fully visible');
 // Keep a DOM handle because the waiting class disappears when revealed.
 // A catalogue photo that starts below the screen should rise with
 // its corresponding text, whereas the first screen remains untouched.
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/soins',{waitUntil:'load'});
 await page.waitForFunction(()=>document.documentElement.classList.contains('cocon-immersive'));
 const offscreenImage=page.locator('.cocon-care-photo img.cocon-motion-wait').first();
 assert.ok(await offscreenImage.count(),'off-screen catalogue photos should reveal too');
 const imageHandle=await offscreenImage.elementHandle();
 assert.ok(await imageHandle.evaluate(e=>e.getBoundingClientRect().top>=innerHeight),'only below-fold images move');
 assert.notEqual(await imageHandle.evaluate(e=>getComputedStyle(e).translate),'none','image has vertical offset');
 await imageHandle.scrollIntoViewIfNeeded();
 await page.waitForFunction(e=>e.classList.contains('cocon-motion-shown')&&getComputedStyle(e).opacity==='1'&&getComputedStyle(e).translate==='none',imageHandle,{timeout:2500});
 const checks=[];
 for(const [w,h] of [[390,844],[1366,768]]){
  await page.setViewportSize({width:w,height:h});
  for(const route of routes){const errors=[];const cb=e=>errors.push(e.message);page.on('pageerror',cb);const r=await page.goto(origin+route,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200,route+' HTTP');await page.waitForFunction(()=>document.documentElement.classList.contains('cocon-immersive'),{},{timeout:2000});const info=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,head:!!document.querySelector('h1'),titleAnimated:!!document.querySelector('h1.cocon-motion-title'),links:document.querySelectorAll('main a[href]').length,css:document.querySelectorAll('link[href*="/site-motion.css"]').length,js:document.querySelectorAll('script[src*="/site-motion.js"]').length}));assert.equal(info.css,1,route+' CSS');assert.equal(info.js,1,route+' JS');assert.ok(info.overflow<=2,`${route} width ${w}: ${info.overflow}`);assert.ok(info.head,route+' H1');assert.ok(info.titleAnimated,route+' H1 motion');assert.deepEqual(errors,[],route+' JS errors');if(route!=='/'){const visual=await page.evaluate(()=>({mode:document.documentElement.dataset.coconMotionPage,translate:[...document.querySelectorAll('.cocon-motion-target')].filter(e=>!e.classList.contains('cocon-motion-wait')).map(e=>getComputedStyle(e).translate),nav:[...document.querySelectorAll('header #links a')].map(a=>a.getAttribute('href')),common:document.querySelectorAll('link[href*="/site-common.css"]').length}));assert.equal(visual.mode,'interior',route);assert.ok(visual.translate.every(t=>t==='none'),route+' no vertical movement of already-visible content');assert.deepEqual(visual.nav,["/","/soins","/cures-bien-etre","/bien-etre-a-deux","/cartes-cadeaux","/le-lieu","/galerie","/prendre-soin-de-soi","/massages-en-entreprise","/contact-et-acces","https://www.planity.com/le-cocon-head-spa-modelage-14130-pont-leveque"],route+' menu order');assert.equal(visual.common,1,route+' one common style');
    // No target whose original box was visible at page load may slide in.
    const waiting=page.locator('.cocon-motion-wait');
    const count=await waiting.count();
    if(count){
      const candidate=await waiting.first().elementHandle();
      const before=await candidate.evaluate(e=>({offset:getComputedStyle(e).translate,top:e.getBoundingClientRect().top,viewport:innerHeight}));
      assert.ok(before.top>=before.viewport,route+' waiting only below the initial viewport');
      await candidate.scrollIntoViewIfNeeded();
      await page.waitForFunction(e=>e.classList.contains('cocon-motion-shown')&&getComputedStyle(e).opacity==='1'&&getComputedStyle(e).translate==='none',candidate,{timeout:2500});
      console.log(w,route,'scroll reveal',count);
    }else console.log(w,route,'no off-screen text to reveal');
  }page.off('pageerror',cb);checks.push([w,route]);}
 }

 // Compare first paint with scripts disabled against the final hydrated header.
 const staticCtx=await browser.newContext({viewport:{width:1366,height:768},hasTouch:true,isMobile:true,javaScriptEnabled:false});
 await staticCtx.route('**/*',r=>!/^https?:/.test(r.request().url())||r.request().url().startsWith(origin)?r.continue():r.abort());
 const staticPage=await staticCtx.newPage();
 const measure=async(p)=>p.evaluate(()=>({height:document.querySelector('header.nav').getBoundingClientRect().height,labels:[...document.querySelectorAll('header #links a')].map(a=>a.getAttribute('aria-label')),visible:[...document.querySelectorAll('header #links a')].filter(a=>a.getClientRects().length).map(a=>a.getAttribute('href'))}));
 for (const route of ['/','/soins','/cures-bien-etre','/head-spa','/mentions-legales']) {
  await staticPage.goto(origin+route,{waitUntil:'load'});const before=await measure(staticPage);
  await page.goto(origin+route,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('link[data-cocon-common-style]')&&document.querySelectorAll('header #links a').length===11);
  const after=await measure(page);
  assert.deepEqual(before.labels,after.labels,route+' same menu on first paint');
  assert.deepEqual(before.visible,after.visible,route+' visible links stable');
  assert.ok(Math.abs(before.height-after.height)<=2,route+' stable header height '+before.height+' / '+after.height);
 }
 await staticCtx.close();
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(origin+'/',{waitUntil:'load'});assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('cocon-immersive')),false);assert.equal(await hero.evaluate(e=>getComputedStyle(e).animationName),'none');
 await ctx.close();console.log('PASS:',checks.length,'routes/viewport states, hero animation, scroll, reduced motion');
 }finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
