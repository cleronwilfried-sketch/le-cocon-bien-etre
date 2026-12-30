const giftLabels = {
  fr: ['Offrir une carte cadeau', 'Offrir une carte cadeau pour Noël'],
  en: ['Give a gift card', 'Give a Christmas gift card'],
  es: ['Regalar una tarjeta regalo', 'Regalar una tarjeta regalo por Navidad'],
  de: ['Einen Gutschein verschenken', 'Weihnachtsgutschein verschenken'],
  it: ['Regala una carta regalo', 'Regala una carta regalo per Natale'],
  nl: ['Geef een cadeaubon', 'Geef een kerstcadeaubon'],
  ru: ['Подарить подарочную карту', 'Подарить подарочную карту на Рождество'],
  zh: ['赠送礼品卡', '赠送圣诞礼品卡'],
  ja: ['ギフトカードを贈る', 'クリスマスギフトカードを贈る']
};

// Point unique de gestion des libellés génériques des cartes cadeaux.
const GIFT_CHRISTMAS_START = '2026-11-27';
const GIFT_CHRISTMAS_END = '2026-12-27'; // date exclusive, heure de Paris
const parisDate = (now = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
export function giftSeasonActive(now = new Date()) {
  const day = parisDate(now);
  return day >= GIFT_CHRISTMAS_START && day < GIFT_CHRISTMAS_END;
}
const oldGenericGiftLabels = ["Offrir une carte cadeaupour Noël","Gutschein verschenken","Подарить сертификат","Acheter une carte cadeau","Buy a gift card","Comprar una tarjeta regalo","Einen Gutschein kaufen","Acquista una carta regalo","Koop een cadeaubon","Купить подарочный сертификат","购买礼品卡","ギフトカードを購入","Acheter une carte cadeau pour Noël","Acheter une carte cadeaupour Noël"];
const normalizeGift = value => String(value || '').normalize('NFC').replace(/\s+/g,' ').trim().toLocaleLowerCase();
const genericGiftLabels = new Set([...Object.values(giftLabels).flat(),...oldGenericGiftLabels].map(normalizeGift));
let currentGiftLang = 'fr', giftTimer, giftWatching = false;
function isGenericGiftLink(link) {
  if (link.matches('.gift-option-cta')) return false;
  const href = link.getAttribute('href') || '';
  if (!/^(?:https?:\/\/www\.lecocon14\.com)?\/(?:#\/)?cartes-cadeaux(?:[\/?#]|$)/i.test(href)) return false;
  const label = link.querySelector('.christmas-gift-label') || link;
  const text = normalizeGift(label.textContent);
  return link.hasAttribute('data-seasonal-gift') || link.hasAttribute('data-gift-synced') || genericGiftLabels.has(text);
}
export function giftLabel(lang, now = new Date()) {return (giftLabels[lang] || giftLabels.fr)[Number(giftSeasonActive(now))];}

// Reserve the same intrinsic space as the seasonal wording, without showing it.
// The visible label and its accessible text remain exactly the neutral label.
function preserveGiftLabelSize(link, label, lang, festive) {
  if (label === link) return;
  if (festive) {
    label.removeAttribute('data-gift-size-reference');
    link.removeAttribute('data-gift-stable-two-line');
    return;
  }
  if (!document.querySelector('link[href*="site-first-paint.css"]') && !document.getElementById('cocon-gift-stable-size')) {
    const style = document.createElement('style');
    style.id = 'cocon-gift-stable-size';
    style.textContent = `.christmas-gift-label[data-gift-size-reference]{display:grid!important;grid-template-columns:minmax(0,1fr);align-items:center}
.christmas-gift-label[data-gift-size-reference]::before{content:attr(data-gift-size-reference);visibility:hidden;grid-area:1/1;white-space:pre-line;min-width:0;pointer-events:none}
.christmas-gift-label[data-gift-size-reference]>.gift-current-label{grid-area:1/1;min-width:0;align-self:center}
a[data-gift-stable-two-line]{min-height:48.8px!important}
@media(max-width:480px){[data-footer-booking] a[data-gift-stable-two-line]{min-height:48px!important}}`;
    document.head.append(style);
  }
  // The French footer and wellness button previously used the neutral text
  // on line one. Keep that existing width and measured two-line minimum height.
  const splitFrench = lang === 'fr' && (link.closest('[data-footer-booking]') || link.closest('.wellness-hero-actions'));
  if (splitFrench) {
    link.setAttribute('data-gift-stable-two-line','');
    label.removeAttribute('data-gift-size-reference');
    if (label.querySelector(':scope > .gift-current-label')) label.textContent = label.textContent;
    return;
  }
  link.removeAttribute('data-gift-stable-two-line');
  const reference = (giftLabels[lang] || giftLabels.fr)[1];
  if (label.getAttribute('data-gift-size-reference') !== reference) label.setAttribute('data-gift-size-reference', reference);
  if (!label.querySelector(':scope > .gift-current-label')) {
    const current = document.createElement('span');
    current.className = 'gift-current-label';
    current.textContent = label.textContent;
    label.replaceChildren(current);
  }
}

export function syncGenericGiftButtons(lang) {
  const festive = giftSeasonActive();
  const text = giftLabel(lang);
  for (const link of document.querySelectorAll('a[href]')) {
    if (!isGenericGiftLink(link)) continue;
    link.setAttribute('data-gift-synced','');
    const label = link.querySelector('.christmas-gift-label') || link;
    const twoLines = festive && lang === 'fr' && (link.closest('[data-footer-booking]') || link.closest('.wellness-hero-actions'));
    const expected = twoLines ? 'Offrir une carte cadeaupour Noël' : text;
    if (label.textContent !== expected) {
      if (twoLines) label.replaceChildren(document.createTextNode('Offrir une carte cadeau'),document.createElement('br'),document.createTextNode('pour Noël'));
      else label.textContent = text;
    }
    preserveGiftLabelSize(link, label, lang, festive);
  }
}
function watchGenericGiftButtons(lang) {
  currentGiftLang=lang;
  syncGenericGiftButtons(lang);
  if (!giftWatching) {
    giftWatching=true;
    const app=document.querySelector('#app')||document.querySelector('main')||document.body;
    if(app) new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('a[href],.christmas-gift-label')||n.querySelector('a[href],.christmas-gift-label'))))) syncGenericGiftButtons(currentGiftLang);
    }).observe(app,{childList:true,subtree:true});
  }
  clearTimeout(giftTimer);
  const end = new Date(GIFT_CHRISTMAS_END+'T00:00:00+01:00').getTime();
  const delay=end-Date.now();
  if(delay>0) giftTimer=setTimeout(()=>paintGiftButtons(currentGiftLang),Math.min(delay+100,2147483647));
}

function stars(side, count) {
  const group = document.createElement('span');
  group.className = 'christmas-stars christmas-stars-' + side;
  group.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) group.append(document.createElement('i'));
  return group;
}

export function addGiftButton(parent, lang) {
  let link = parent.querySelector('[data-seasonal-gift]');
  if (!link) {
    link = document.createElement('a');
    link.dataset.seasonalGift = '';
    link.href = '/cartes-cadeaux';
    link.className = 'btn btn-ghost cocon-gift-animated christmas-gift-cta';
    const label = document.createElement('span');
    label.className = 'christmas-gift-label';
    link.append(stars('left', 4), label, stars('right', 5));
    parent.append(link);
  }
  const christmas = giftSeasonActive();
  const label = link.querySelector('.christmas-gift-label');
  const text = giftLabel(lang);
  if (christmas && lang === 'fr' && (parent.hasAttribute('data-footer-booking') || parent.classList.contains('wellness-hero-actions'))) {
    label.replaceChildren(document.createTextNode('Offrir une carte cadeau'), document.createElement('br'), document.createTextNode('pour Noël'));
  } else {
    label.textContent = text;
  }
}

export function paintGiftButtons(lang) {
  const footer = document.querySelector('footer .footer-address');
  const booking = document.querySelector('header nav a[href*="planity.com"]');
  if (footer && booking) {
    let actions = footer.parentElement.querySelector('[data-footer-booking]');
    if (!actions) {
      actions = document.createElement('div');
      actions.dataset.footerBooking = '';
      actions.style.cssText = 'display:grid;justify-items:center;gap:8px;margin:12px auto;max-width:22rem';
      const reserve = booking.cloneNode(true);
      reserve.className = 'btn';
      reserve.style.cssText = 'display:inline-block;padding:9px 16px;border:1px solid #dfbd86;border-radius:5px;text-align:center';
      actions.append(reserve);
      footer.after(actions);
    }
    const reserve = actions.querySelector('a[href*="planity.com"]');
    if (reserve) {
      reserve.textContent = booking.getAttribute('aria-label') || booking.textContent;
      reserve.style.setProperty('color', '#242424', 'important');
      reserve.style.setProperty('-webkit-text-fill-color', '#242424', 'important');
      reserve.style.setProperty('background', '#dfb98e', 'important');
      reserve.style.setProperty('opacity', '1', 'important');
      reserve.style.setProperty('text-shadow', 'none', 'important');
      reserve.style.setProperty('font-weight', '700', 'important');
      for (const [key,value] of Object.entries({'box-sizing':'border-box','width':'auto','max-width':'100%','min-height':'36px','display':'flex','align-items':'center','justify-content':'center','padding':'8px 16px','font-size':'12px','line-height':'1.4','letter-spacing':'.08em','border-radius':'5px','text-transform':'uppercase','text-align':'center'})) reserve.style.setProperty(key,value,'important');
      actions.style.setProperty('width','100%','important');
      actions.style.setProperty('max-width','22rem','important');
    }
    addGiftButton(actions, lang);
  }
  const route = location.hash.startsWith('#/') ? location.hash.slice(1) : location.pathname;
  if (!/^\/head-spa(?:\.html)?\/?$/.test(route)) { watchGenericGiftButtons(lang); return; }
  const reserve = document.querySelector('main a[href*="planity.com"], #app a[href*="planity.com"]');
  if (reserve) {
    const parent = reserve.parentElement;
    parent.style.display = 'flex';
    parent.style.flexDirection = 'column';
    parent.style.alignItems = 'center';
    parent.style.gap = '8px';
    addGiftButton(parent, lang);
  }
  watchGenericGiftButtons(lang);
}
