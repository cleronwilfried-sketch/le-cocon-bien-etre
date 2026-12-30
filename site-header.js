import('/site-common.js?v=20261230stablefade2').then(chrome=>chrome.init()).catch(console.error);
const consentScript=document.createElement('script');consentScript.src='/site-consent.js?v=20261210meta1';document.head.append(consentScript);
/* Apply the shared festive gift CTA to action links, not navigation or footer links. */
function coconDecorateGiftActions(){
 document.querySelectorAll('a[href],a.gift-option-cta').forEach(a=>{
  if(a.closest('header,footer,nav')||a.closest('.hero-home')||a.classList.contains('cocon-gift-animated'))return;
  const href=a.getAttribute('href')||'';
  const giftRoute=/^(?:(?:https?:\/\/www\.lecocon14\.com)?\/)(?:#\/)?(?:cartes-cadeaux|carte-cadeau|bons-cadeaux|bon-cadeau)(?:[\/#?]|$)/i.test(href);
  const action=a.matches('.btn,.button,.book,.gift-option-cta,[role="button"],.mini-links a')||/offrir une carte cadeau/i.test(a.textContent);
  if(!a.classList.contains('gift-option-cta')&&!(giftRoute&&action))return;
  a.classList.add('cocon-gift-animated','christmas-gift-cta');
  if(a.querySelector('.christmas-stars'))return;
  const label=document.createElement('span');label.className='christmas-gift-label';
  while(a.firstChild)label.appendChild(a.firstChild);
  function stars(side,n){const span=document.createElement('span');span.className='christmas-stars christmas-stars-'+side;span.setAttribute('aria-hidden','true');for(let i=0;i<n;i++)span.appendChild(document.createElement('i'));return span;}
  a.append(stars('left',4),label,stars('right',5));
 });
}

coconDecorateGiftActions();

/* Nos soins est la référence : les pages détaillées conservent leur HTML de secours pour le référencement. */
(async function syncCareCatalogue(){
 const route=location.pathname.replace(/\/$/,'').replace(/\.html$/,'');
 const selections={
 '/head-spa':[['rituel-1',[0,1,2,3]],['rituel-5',[1]]],
 '/massage-huiles':[['rituel-amande',[0,1]],['rituel-2',[0,1]],['rituel-fleur-oranger',[0,1]],['rituel-moorea',[0,1]],['rituel-3',[0,1]]],
 '/massage-bien-etre':[['rituel-4',[0,1]],['rituel-amande',[0,1]],['rituel-2',[0,1]],['rituel-fleur-oranger',[0,1]],['rituel-moorea',[0,1]],['rituel-3',[0,1]],['rituel-5',[0]]],
 '/massage-pierres-chaudes':[['rituel-4',[0,1]],['rituel-5',[0]]],
 '/reflexologie-plantaire':[['rituel-6',[0,1]]],
 '/reflexologie-palmaire':[['rituel-6',[0,2]],['rituel-5',[1]]],
 '/naturopathie':[['rituel-7',[0,1]]],
 '/rituels-premium':[['rituel-5',[0,1]]]
 };
 if(!selections[route])return;
 // Keep the title, complete age range and duration/price together on narrow screens.
 function formatCareHeading(h,title,duration){
  const ageMatch=title.match(/\s*(\(\s*\d+\s*(?:à|[-–])\s*\d+\s*ans\s*\))\s*$/i);
  const name=document.createElement('span');name.className='care-heading-name';name.textContent=ageMatch?title.slice(0,ageMatch.index).trim():title;
  const separator=document.createElement('span');separator.className='care-heading-separator';separator.textContent=' · ';
  const meta=document.createElement('span');meta.className='care-heading-meta';meta.textContent=duration;
  h.classList.add('care-formula-heading');
  h.replaceChildren(name);
  if(ageMatch){const age=document.createElement('span');age.className='care-heading-age';age.textContent=ageMatch[1];h.append(' ',age);}
  h.append(separator,meta);
 }
 if(route!=='/rituels-premium'){
  const style=document.createElement('style');style.textContent='.care-formula-heading .care-heading-age,.care-formula-heading .care-heading-meta{white-space:nowrap}@media(max-width:767px){main .care-formula-heading{line-height:1.35;overflow-wrap:normal}main .care-formula-heading .care-heading-name{display:block}main .care-formula-heading .care-heading-age,main .care-formula-heading .care-heading-meta{display:block;margin-top:.18em;font-size:.92em;white-space:nowrap}main .care-formula-heading .care-heading-separator{display:none}}';document.head.append(style);
  document.querySelectorAll('main h3').forEach(h=>{const match=h.textContent.trim().match(/^(.*?)\s*·\s*(\d+\s*(?:h(?:\s*\d+)?|min)\s*·\s*\d+(?:[,.]\d+)?\s*€)$/i);if(match)formatCareHeading(h,match[1],match[2]);});
 }
 try{
 const response=await fetch('/soins.html',{cache:'no-cache'});if(!response.ok)return;
 const doc=new DOMParser().parseFromString(await response.text(),'text/html');
 const entries=selections[route].flatMap(([id,indices])=>{const card=doc.getElementById(id);if(!card)throw Error('Missing category');const rows=Array.from(card.querySelectorAll('.catalogue-formulas details'));return indices.map(i=>{const row=rows[i];if(!row)throw Error('Missing formula');const title=row.querySelector('summary span:first-child').textContent.trim().replace(/\.$/,'');const duration=row.querySelector('.catalogue-duration').textContent.trim();const description=row.querySelector('p').textContent.trim();return {title,duration,description};});});
 if(route==='/rituels-premium'){const panels=[document.querySelector('.premium-cards .serenite'),document.querySelector('.premium-cards .harmonie')];if(panels.some(p=>!p))return;panels.forEach((p,i)=>{p.querySelector('h2').textContent=entries[i].title;p.querySelector('.premium-price').textContent=entries[i].duration;p.querySelector('p').textContent=entries[i].description;});panels[0].parentNode.append(...panels);}
 else{const heads=Array.from(document.querySelectorAll('main h3')).filter(h=>/\d+\s*€/.test(h.textContent));if(heads.length!==entries.length||heads.some(h=>h.nextElementSibling?.tagName!=='P'))return;heads.forEach((h,i)=>{formatCareHeading(h,entries[i].title,entries[i].duration);h.nextElementSibling.textContent=entries[i].description;});}
 }catch(e){/* Retain the published static catalogue if unavailable. */}
})();
