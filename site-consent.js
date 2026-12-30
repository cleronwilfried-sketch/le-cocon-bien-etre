(()=>{'use strict';
const GA_ID='G-1XNQ6CM3KD'; // Set the GA4 measurement ID here before enabling analytics.
const key='lecocon-consent-v2',ttl=180*86400000;
const words={
fr:['Respect de votre vie privée','Avec votre accord, nous utilisons des statistiques de fréquentation et des contenus Google Maps. Vous pouvez modifier votre choix à tout moment.','Tout refuser','Tout accepter','Personnaliser mes choix','Statistiques de fréquentation','Carte Google Maps','Enregistrer mes choix','Gérer mes cookies','Politique de gestion des cookies','Autoriser Google Maps'],
en:['Your privacy','With your consent, we use audience statistics and Google Maps content. You can change your choice at any time.','Reject all','Accept all','Customize','Audience statistics','Google Maps','Save choices','Manage cookies','Cookie policy','Allow Google Maps'],
es:['Tu privacidad','Con tu permiso usamos estadísticas de visitas y Google Maps. Puedes cambiar tu elección en cualquier momento.','Rechazar todo','Aceptar todo','Personalizar','Estadísticas','Google Maps','Guardar preferencias','Gestionar cookies','Política de cookies','Permitir Google Maps'],
de:['Ihre Privatsphäre','Mit Ihrer Zustimmung nutzen wir Besucherstatistiken und Google Maps. Sie können Ihre Auswahl jederzeit ändern.','Alle ablehnen','Alle akzeptieren','Anpassen','Besucherstatistiken','Google Maps','Auswahl speichern','Cookies verwalten','Cookie-Richtlinie','Google Maps erlauben'],
it:['La tua privacy','Con il tuo consenso utilizziamo statistiche di visita e Google Maps. Puoi cambiare scelta in qualsiasi momento.','Rifiuta tutto','Accetta tutto','Personalizza','Statistiche','Google Maps','Salva preferenze','Gestisci cookie','Informativa cookie','Consenti Google Maps'],
nl:['Uw privacy','Met uw toestemming gebruiken we bezoekersstatistieken en Google Maps. U kunt uw keuze altijd wijzigen.','Alles weigeren','Alles accepteren','Aanpassen','Bezoekersstatistieken','Google Maps','Keuzes opslaan','Cookies beheren','Cookiebeleid','Google Maps toestaan'],
ru:['Ваша конфиденциальность','С вашего согласия мы используем статистику посещений и Google Maps. Вы можете изменить выбор в любое время.','Отклонить всё','Принять всё','Настроить','Статистика посещений','Google Maps','Сохранить выбор','Управление cookies','Политика cookies','Разрешить Google Maps'],
zh:['您的隐私','经您同意，我们使用访问统计和 Google 地图。您可以随时更改选择。','全部拒绝','全部接受','自定义','访问统计','Google 地图','保存选择','管理 Cookie','Cookie 政策','允许 Google 地图'],
ja:['プライバシー','同意いただいた場合、アクセス統計と Google マップを利用します。選択はいつでも変更できます。','すべて拒否','すべて許可','設定','アクセス統計','Google マップ','設定を保存','Cookie の管理','Cookie ポリシー','Google マップを許可']};
const metaWords={"fr":["Avec votre accord, nous utilisons des statistiques de fréquentation, Google Maps et le Pixel Meta pour mesurer et optimiser nos publicités. Vous pouvez modifier votre choix à tout moment.","Mesure publicitaire Meta (Facebook et Instagram)"],"en":["With your consent, we use audience statistics, Google Maps and the Meta Pixel to measure and optimize our advertising. You can change your choice at any time.","Meta advertising measurement (Facebook and Instagram)"],"es":["Con su consentimiento usamos estadísticas, Google Maps y el píxel de Meta para medir y optimizar nuestra publicidad. Puede cambiar su elección en cualquier momento.","Medición publicitaria de Meta (Facebook e Instagram)"],"de":["Mit Ihrer Einwilligung verwenden wir Besucherstatistiken, Google Maps und den Meta-Pixel zur Messung und Optimierung unserer Werbung. Sie können Ihre Auswahl jederzeit ändern.","Meta-Werbemessung (Facebook und Instagram)"],"it":["Con il tuo consenso usiamo statistiche, Google Maps e il Pixel Meta per misurare e ottimizzare la pubblicità. Puoi cambiare scelta in qualsiasi momento.","Misurazione pubblicitaria Meta (Facebook e Instagram)"],"nl":["Met uw toestemming gebruiken we bezoekersstatistieken, Google Maps en de Meta Pixel om onze advertenties te meten en te optimaliseren. U kunt uw keuze altijd wijzigen.","Meta-advertentiemeting (Facebook en Instagram)"],"ru":["С вашего согласия мы используем статистику посещений, Google Карты и пиксель Meta для измерения и оптимизации рекламы. Вы можете изменить выбор в любое время.","Измерение рекламы Meta (Facebook и Instagram)"],"zh":["经您同意，我们使用访问统计、Google 地图和 Meta 像素衡量和优化广告。您可以随时更改选择。","Meta 广告衡量（Facebook 和 Instagram）"],"ja":["同意いただいた場合、アクセス統計、Google マップ、広告の測定と最適化のための Meta ピクセルを使用します。選択はいつでも変更できます。","Meta 広告測定（Facebook・Instagram）"]};
let choice=null,loaded=false,lastPage='',panel=null;
try{const v=JSON.parse(localStorage.getItem(key));if(v&&Date.now()-v.at<ttl)choice=v}catch(e){}
const w=()=>{const l=document.documentElement.lang;const t=[...(words[l]||words.fr)],m=metaWords[l]||metaWords.fr;t[1]=m[0];t[11]=m[1];return t;};
if(!document.querySelector('link[href*="site-first-paint.css"]')){const css=document.createElement('style');css.textContent='#cocon-consent{position:fixed;bottom:16px;left:16px;right:16px;max-width:640px;margin:auto;z-index:9999;background:#262f31;color:#fbf7f1;border:1px solid #dfb98e;border-radius:12px;padding:20px;box-shadow:0 8px 40px #0008;font:14px/1.5 Arial,sans-serif;max-height:85vh;overflow:auto}#cocon-consent h2{font:22px Georgia,serif;margin:0 0 10px;color:#dfb98e}#cocon-consent button,.cocon-map-choice{font:inherit;color:#fbf7f1;background:#344043;border:1px solid #dfb98e;border-radius:5px;padding:10px;cursor:pointer}#cocon-consent .choices{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#cocon-consent .choices button{flex:1}#cocon-consent a{color:#dfb98e;text-decoration:underline}#cocon-consent label{display:block;margin:10px 0}.cocon-map-choice{display:block;margin:16px auto}';document.head.append(css);}
function event(name,params){if(choice?.analytics&&loaded)window.gtag('event',name,params)}
function analyticsLocation(){
 const base=location.origin+location.pathname, hash=location.hash.split('?')[0];
 const q=new URLSearchParams(location.search);
 if(location.pathname!=='/cartes-cadeaux'||!['utm_source','utm_medium','utm_campaign','utm_content'].every(k=>q.getAll(k).length===1))return base+hash;
 const content=q.get('utm_content');
 if(q.get('utm_source')!=='meta'||q.get('utm_medium')!=='paid_social'||q.get('utm_campaign')!=='nouvel_an_2027'||!['head_spa','massage'].includes(content))return base+hash;
 return base+'?'+new URLSearchParams({utm_source:'meta',utm_medium:'paid_social',utm_campaign:'nouvel_an_2027',utm_content:content}).toString()+hash;
}
function analytics(){if(!GA_ID)return;window['ga-disable-'+GA_ID]=!choice?.analytics;if(!choice?.analytics){if(loaded)window.gtag('consent','update',{analytics_storage:'denied'});return}if(!loaded){window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());window.gtag('config',GA_ID,{send_page_view:false,cookie_expires:15552000,cookie_update:false,allow_google_signals:false,allow_ad_personalization_signals:false});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA_ID);document.head.append(s);loaded=true}else window.gtag('consent','update',{analytics_storage:'granted'});const p=location.pathname+location.hash;if(p!==lastPage){lastPage=p;event('page_view',{page_location:analyticsLocation(),page_title:document.title,language:document.documentElement.lang})}}

const META_ID='2298441037038848';
let metaLoaded=false,metaGranted=false,lastMetaPage='';
function metaRoute(){
 const raw=location.hash.startsWith('#/')?location.hash.slice(2).split('?')[0]:location.pathname.replace(/^\//,'').replace(/\.html$/,'').replace(/\/$/,'');
 return raw==='index'?'':raw;
}
function metaAllowed(){
 if(choice?.marketing!==true||Date.now()-choice.at>=ttl||navigator.globalPrivacyControl===true)return false;
 if(!['','head-spa','cartes-cadeaux','bons-cadeaux'].includes(metaRoute()))return false;
 for(const k of new URLSearchParams(location.search).keys())if(!/^(fbclid|utm_(source|medium|campaign|content|term|id))$/.test(k))return false;
 return !location.hash.includes('?');
}
function clearMetaCookies(){
 for(const item of document.cookie.split(';')){
 const name=item.split('=')[0].trim();
 if(!/^_(fbp|fbc|fbleid)$/.test(name))continue;
 for(const domain of ['',location.hostname,'.'+location.hostname.replace(/^www\./,'')])document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'');
 }
}
function metaConsent(){
 if(!metaAllowed()){
  if(metaLoaded&&metaGranted){window.fbq('consent','revoke');metaGranted=false;lastMetaPage='';}
  return;
 }
 if(!metaLoaded){
  if(window.fbq)return;
  const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
  n('consent','grant');n('set','autoConfig',false,META_ID);n('init',META_ID);
  metaLoaded=true;metaGranted=true;
  const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(s);
 }else if(!metaGranted){window.fbq('consent','grant');metaGranted=true;}
 const p=location.pathname+'#'+metaRoute();
 if(p!==lastMetaPage){lastMetaPage=p;window.fbq('trackSingle',META_ID,'PageView');}
}
function metaClick(a){
 if(!metaAllowed()||!metaLoaded||!metaGranted)return;
 try{const u=new URL(a.href,location.href);if(u.protocol==='https:'&&(u.hostname==='planity.com'||u.hostname.endsWith('.planity.com')))window.fbq('trackSingleCustom',META_ID,'PlanityClick');}catch(e){}
}
window.addEventListener('storage',e=>{if(e.key!==key)return;try{const v=JSON.parse(e.newValue);choice=v&&Date.now()-v.at<ttl?v:null}catch(err){choice=null}metaConsent();if(!choice?.marketing)clearMetaCookies();});

function maps(){document.querySelectorAll('iframe[data-consent-map]').forEach(f=>{let b=f.nextElementSibling;if(!b?.classList.contains('cocon-map-choice')){b=document.createElement('button');b.type='button';b.className='cocon-map-choice';b.onclick=()=>show(true);f.after(b)}b.onclick=()=>show(true);if(b.textContent!==w()[10])b.textContent=w()[10];b.hidden=!!choice?.maps;b.style.display=choice?.maps?'none':'block';f.hidden=!choice?.maps;f.style.display=choice?.maps?'':'none';if(choice?.maps){if(!f.hasAttribute('src'))f.src=f.dataset.consentMap}else f.removeAttribute('src')})}
function clearAnalyticsCookies(){for(const item of document.cookie.split(';')){const name=item.split('=')[0].trim();if(!/^_ga(?:_|$)/.test(name))continue;for(const domain of ['',location.hostname,'.'+location.hostname.replace(/^www\./,'')])document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'');}}function save(a,m,marketing=false){const withdraw=!!choice?.analytics&&!a;const withdrawMeta=choice?.marketing===true&&!marketing;choice={analytics:a,maps:m,marketing:marketing===true,at:Date.now()};try{localStorage.setItem(key,JSON.stringify(choice))}catch(e){}panel?.remove();panel=null;if(withdrawMeta){if(metaLoaded)window.fbq('consent','revoke');clearMetaCookies();}if(withdraw||withdrawMeta){if(withdraw){window['ga-disable-'+GA_ID]=true;clearAnalyticsCookies();}location.reload();return}analytics();maps();metaConsent()}
function show(custom=false){panel?.remove();const t=w();panel=document.createElement('section');panel.id='cocon-consent';panel.setAttribute('role','region');panel.setAttribute('aria-label',t[0]);panel.innerHTML='<h2>'+t[0]+'</h2><p>'+t[1]+'</p><a href="/#/cookies">'+t[9]+'</a><div class="choices"><button data-action="no">'+t[2]+'</button><button data-action="yes">'+t[3]+'</button></div><div class="choices"><button data-action="custom">'+t[4]+'</button></div><div data-options '+(custom?'':'hidden')+'><label><input type="checkbox" id="cocon-a" '+(choice?.analytics?'checked':'')+'> '+t[5]+'</label><label><input type="checkbox" id="cocon-m" '+(choice?.maps?'checked':'')+'> '+t[6]+'</label><label><input type="checkbox" id="cocon-meta" '+(choice?.marketing===true?'checked':'')+'> '+t[11]+'</label><button data-action="save">'+t[7]+'</button></div>';panel.onclick=e=>{const a=e.target.dataset.action;if(a==='no')save(false,false,false);if(a==='yes')save(true,true,true);if(a==='custom')panel.querySelector('[data-options]').hidden=false;if(a==='save')save(panel.querySelector('#cocon-a').checked,panel.querySelector('#cocon-m').checked,panel.querySelector('#cocon-meta').checked)};document.body.append(panel)}

// Persistent mobile booking shortcut. Hidden on legal pages and during overlays.
const mobileBookingLabels={fr:'Réserver sur Planity',en:'Book on Planity',es:'Reservar en Planity',de:'Auf Planity buchen',it:'Prenota su Planity',nl:'Boek via Planity',ru:'Записаться через Planity',zh:'在 Planity 预约',ja:'Planityで予約'};
if(!document.querySelector('link[href*="site-first-paint.css"]')){const mobileBookingStyle=document.createElement('style');
mobileBookingStyle.textContent='#cocon-mobile-book{display:none}@media(max-width:760px){#cocon-mobile-book:not([hidden]){display:block;position:fixed;left:0;right:0;bottom:0;z-index:29;padding:8px 14px calc(8px + env(safe-area-inset-bottom,0px));background:#1d2628;border-top:1px solid rgba(223,185,142,.35);text-align:center;box-sizing:border-box}#cocon-mobile-book a{display:block;max-width:440px;margin:auto;padding:12px 16px;border-radius:8px;background:#dfb98e;color:#20292b;text-decoration:none;font:600 15px/1.35 Arial,sans-serif;box-sizing:border-box}#cocon-mobile-book a:focus-visible{outline:2px solid #fff;outline-offset:3px}body:has(#cocon-mobile-book:not([hidden])){padding-bottom:calc(70px + env(safe-area-inset-bottom,0px))}body:has(#cocon-consent) #cocon-mobile-book,body:has(.lightbox.open) #cocon-mobile-book,body:has(dialog[open]) #cocon-mobile-book{display:none!important}}';
// A moving warm-white reflection, matching the gift card, without stars.
mobileBookingStyle.textContent+='@media(max-width:760px){#cocon-mobile-book a{position:relative;overflow:hidden;isolation:isolate;background:#dfb98e;transform:translateZ(0);-webkit-tap-highlight-color:transparent}#cocon-mobile-book a::after{content:"";position:absolute;top:-50%;bottom:-50%;left:0;width:42%;background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,.92) 50%,transparent 100%);pointer-events:none;will-change:transform;transform:translate3d(-160%,0,0) skewX(-22deg);animation:cocon-mobile-book-shimmer 2.8s linear infinite;animation-play-state:running!important}#cocon-mobile-book a:is(:hover,:active,:focus)::after{animation-play-state:running!important}}@keyframes cocon-mobile-book-shimmer{0%{transform:translate3d(-160%,0,0) skewX(-22deg)}68%,100%{transform:translate3d(350%,0,0) skewX(-22deg)}}@media(prefers-reduced-motion:reduce){#cocon-mobile-book a::after{animation:none;display:none}}';
document.head.append(mobileBookingStyle);}
function refreshMobileBooking(){
 let box=document.getElementById('cocon-mobile-book');
 if(!box){box=document.createElement('div');box.id='cocon-mobile-book';const a=document.createElement('a');a.href='https://www.planity.com/le-cocon-head-spa-modelage-14130-pont-leveque';a.target='_blank';a.rel='noopener noreferrer';box.append(a);document.body.append(box);}
 const route=location.hash.startsWith('#/')?location.hash.slice(2).split('?')[0]:location.pathname.replace(/^\//,'').replace(/\.html$/,'');
 const hide=/^(mentions-legales|politique-confidentialite|cookies)$/.test(route);if(box.hidden!==hide)box.hidden=hide;
 const label=mobileBookingLabels[document.documentElement.lang]||mobileBookingLabels.fr;
 if(box.firstElementChild.textContent!==label)box.firstElementChild.textContent=label;
}

function refresh(){refreshMobileBooking();const f=document.querySelector('#footer-nav')||document.querySelector('footer');if(f&&!f.querySelector('[data-cookie-settings]')){const a=document.createElement('a');a.href='#';a.dataset.cookieSettings='1';a.onclick=e=>{e.preventDefault();show(true)};f.append(a)}const a=f?.querySelector('[data-cookie-settings]');if(a){a.onclick=e=>{e.preventDefault();show(true)};if(a.textContent!==w()[8])a.textContent=w()[8];}maps();analytics();metaConsent()}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;metaClick(a);const h=a.getAttribute('href');let n=h.startsWith('tel:')?'click_phone':h.startsWith('mailto:')?'click_email':h.includes('planity.com')?'click_planity':(h.includes('cartes-cadeaux')||h.includes('bons-cadeaux'))?'click_gift_cards':h.includes('massages-en-entreprise')||h.includes('#/entreprises')?'click_enterprises':null;if(n)event(n,{page_path:location.pathname+location.hash.split('?')[0]})});
let pending=false;new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;refresh()})}}).observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',refresh);document.querySelector('#language')?.addEventListener('change',()=>{refresh();if(panel)show()});refresh();if(!choice||typeof choice.marketing!=='boolean')show();
})();