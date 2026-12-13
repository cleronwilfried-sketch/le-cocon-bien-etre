const giftLabels = {
  fr: ['Acheter une carte cadeau', 'Acheter une carte cadeau pour Noël'],
  en: ['Buy a gift card', 'Buy a Christmas gift card'],
  es: ['Comprar una tarjeta regalo', 'Comprar una tarjeta regalo para Navidad'],
  de: ['Einen Gutschein kaufen', 'Einen Weihnachtsgutschein kaufen'],
  it: ['Acquista una carta regalo', 'Acquista una carta regalo per Natale'],
  nl: ['Koop een cadeaubon', 'Koop een cadeaubon voor Kerstmis'],
  ru: ['Купить подарочный сертификат', 'Купить подарочный сертификат на Рождество'],
  zh: ['购买礼品卡', '购买圣诞礼品卡'],
  ja: ['ギフトカードを購入', 'クリスマスギフトカードを購入']
};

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
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const christmas = date >= '2026-11-27' && date < '2027-01-05';
  const label = link.querySelector('.christmas-gift-label');
  const text = (giftLabels[lang] || giftLabels.fr)[Number(christmas)];
  if (christmas && lang === 'fr' && (parent.hasAttribute('data-footer-booking') || parent.classList.contains('wellness-hero-actions'))) {
    label.replaceChildren(document.createTextNode('Acheter une carte cadeau'), document.createElement('br'), document.createTextNode('pour Noël'));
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
  if (!/^\/head-spa(?:\.html)?\/?$/.test(route)) return;
  const reserve = document.querySelector('main a[href*="planity.com"], #app a[href*="planity.com"]');
  if (reserve) {
    const parent = reserve.parentElement;
    parent.style.display = 'flex';
    parent.style.flexDirection = 'column';
    parent.style.alignItems = 'center';
    parent.style.gap = '8px';
    addGiftButton(parent, lang);
  }
}
