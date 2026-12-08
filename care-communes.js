// La page Contact et accès conserve la liste de référence des communes.
let townsRequest;
function loadTowns() {
  if (!townsRequest) {
    townsRequest = fetch('/contact-et-acces.html').then(async response => {
      if (!response.ok) throw new Error('Page indisponible');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const list = page.querySelector('#communes-20-km ul');
      if (!list || !list.children.length) throw new Error('Liste indisponible');
      return list;
    }).catch(error => {
      townsRequest = undefined;
      throw error;
    });
  }
  return townsRequest;
}
document.addEventListener('toggle', async event => {
  const panel = event.target;
  if (!panel.matches?.('details.care-communes[open]')) return;
  const target = panel.querySelector('[data-communes-list]');
  if (!target || target.querySelector('ul')) return;
  target.textContent = 'Chargement des communes…';
  try {
    const list = await loadTowns();
    const note = document.createElement('p');
    note.textContent = 'Communes par ordre alphabétique. Les distances sont mesurées à vol d’oiseau entre les mairies.';
    target.replaceChildren(note, list.cloneNode(true));
  } catch {
    target.textContent = 'La liste est disponible sur la page Contact et accès, accessible par le lien ci-dessus.';
  }
}, true);
