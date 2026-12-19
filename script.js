// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
const setMenu = open => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Open a <details> when the URL points at it
const openTarget = () => { const t = location.hash && document.querySelector(location.hash); if (t?.tagName === 'DETAILS') t.open = true; };
openTarget(); addEventListener('hashchange', openTarget);

// Forms open the visitor's email app, prefilled
document.querySelectorAll('form[data-mailto]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const body = [...new FormData(form).entries()].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
}));
