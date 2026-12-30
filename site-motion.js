/* Progressive enhancement: no price, link, label, consent, or booking changes. */
(() => {
  'use strict';
  if (!('IntersectionObserver' in window) || !('matchMedia' in window)) return;
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selector = 'main:not(.legal-shell) :is(.sectiontop,.testimonials-heading,.photo-heading,.cures-heading,.cures-home-promo-inner>div,.split>.copy,.home-care-families>a,.testimonial-card,.salon-grid>button,.catalogue-card,.cure-offer,.premium-cards>.panel,.content>.panel,.company-grid,.company-translated-content .company-grid,.gift-option,.info-card)';
  const wait = 'cocon-motion-wait';
  const show = 'cocon-motion-shown';
  const target = 'cocon-motion-target';
  const title = 'cocon-motion-title';
  const enabled = 'cocon-immersive';
  let observer, mutations, frame = 0;
  let marked = new Set();
  const reveal = el => {
    el.classList.remove(wait);
    el.classList.add(show);
    if (observer) observer.unobserve(el);
  };
  function scan() {
    frame = 0;
    if (media.matches || !observer) return;
    document.querySelectorAll('main h1,body > .hero h1').forEach(el => {
      if (!el.closest('[role="dialog"],dialog,.lightbox')) el.classList.add(title);
    });
    let count = 0;
    const elements = [...document.querySelectorAll(selector)];
    const set = new Set(elements);
    for (const el of marked) if (!el.isConnected) {observer.unobserve(el);marked.delete(el);}
    for (const el of elements) {
      // No nested animations, forms, dialogs, maps, or interactive premium content.
      if (marked.has(el) || el.closest('[role="dialog"],dialog,.lightbox,form,.contact-map,[aria-hidden="true"]')) continue;
      if (el.querySelector('form,iframe,[role="dialog"],dialog')) continue;
      let ancestor = el.parentElement;
      while (ancestor && !set.has(ancestor)) ancestor = ancestor.parentElement;
      if (ancestor) continue;
      if (!el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.height <= 0 || r.width <= 0 || r.height > window.innerHeight * 2) continue;
      marked.add(el);
      el.classList.add(target);
      el.style.setProperty('--cocon-motion-delay', ((count++) % 3) * 70 + 'ms');
      // Keep everything visible in the first screen and content already passed.
      if (r.top < window.innerHeight * .90 || el.contains(document.activeElement)) {
        reveal(el);
      } else {
        el.classList.add(wait);
        observer.observe(el);
      }
    }
  }
  function queue() { if (!frame) frame = requestAnimationFrame(scan); }
  function stop() {
    root.classList.remove(enabled);
    if (observer) observer.disconnect();
    if (mutations) mutations.disconnect();
    observer = mutations = null;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    for (const el of marked) { el.classList.remove(wait, show, target);el.style.removeProperty('--cocon-motion-delay'); }
    marked.clear();
    document.querySelectorAll('.'+title).forEach(el => el.classList.remove(title));
  }
  function start() {
    stop();
    if (media.matches) return;
    try {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
      }, {threshold:.04});
      root.classList.add(enabled);
      scan();
      if ('MutationObserver' in window) {
        mutations = new MutationObserver(queue);
        mutations.observe(document.body, {subtree:true, childList:true});
      }
    } catch (error) {
      // Functional content stays visible even if an old browser rejects an API.
      stop();
    }
  }
  document.addEventListener('focusin',event => {
    const el = event.target.closest?.('.'+wait);
    if (el) reveal(el);
  });
  window.addEventListener('resize',queue,{passive:true});
  if (media.addEventListener) media.addEventListener('change',start);
  else if (media.addListener) media.addListener(start);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
