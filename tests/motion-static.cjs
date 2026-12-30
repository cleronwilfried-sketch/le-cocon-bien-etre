const assert=require('node:assert/strict'),fs=require('node:fs');
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/www\.lecocon14\.com([^<]*)<\/loc>/g)].map(x=>x[1]).filter(x=>!x.includes('.')).concat(['/mentions-legales','/politique-confidentialite','/cookies','/conditions-generales']);
assert.equal(urls.length,23,'all 23 canonical pages');
for(const u of urls){const p=u==='/'?'index.html':u.slice(1)+'.html';const html=fs.readFileSync(p,'utf8');assert.equal((html.match(/<link[^>]+href="\/site-motion\.css\?v=20261230(?:stablefade2|homepaint4)"/g)||[]).length,1,p+' motion stylesheet');assert.equal((html.match(/<script[^>]+src="\/site-motion\.js\?v=20261230stablefade2"/g)||[]).length,1,p+' motion script');}
assert.ok(fs.readFileSync('site-motion.css','utf8').includes('prefers-reduced-motion'));
assert.ok(fs.readFileSync('site-motion.js','utf8').includes('IntersectionObserver'));
console.log('PASS 23 pages, shared motion and reduced motion');

const expected=["/","/soins","/cures-bien-etre","/bien-etre-a-deux","/cartes-cadeaux","/le-lieu","/galerie","/prendre-soin-de-soi","/massages-en-entreprise","/contact-et-acces","https://www.planity.com/le-cocon-head-spa-modelage-14130-pont-leveque"];
for(const u of urls){const p=u==='/'?'index.html':u.slice(1)+'.html';const html=fs.readFileSync(p,'utf8');const nav=html.match(/<nav id="links"[^>]*>[\s\S]*?<\/nav>/)[0];assert.deepEqual([...nav.matchAll(/<a[^>]*href="([^"]+)"/g)].map(m=>m[1]),expected,p+' first-render nav');assert.equal((html.match(/<link[^>]*href="\/site-common\.css\?v=[^"]+"/g)||[]).length,1,p+' one preloaded common style');assert.ok(html.includes('data-cocon-motion-page="'+(u==='/'?'home':'interior')+'"'),p+' mode');}
assert.match(fs.readFileSync('site-motion.css','utf8'),/@view-transition\s*\{\s*navigation:none;/);
console.log('PASS one initial menu and no cross-document snapshots');
