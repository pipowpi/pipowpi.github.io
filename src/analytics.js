// Visitor events for GoatCounter, loaded only when SITE.goatcounter is set (entry-server.jsx adds
// GoatCounter's script). No cookies and nothing personal: each event is a name and a count.
//   - clicks on anything marked data-track="name" (hero buttons, highlights, case studies, resume links)
//   - resume downloads, email links and LinkedIn or GitHub links, wherever they are
//   - the jump box being opened
//   - scroll depth (25, 50, 75 and 100 percent of the page, once each per visit to the page)
//   - which home page sections came into view (once each)
const queue = [];
const page = document.getElementById('page-data') ? JSON.parse(document.getElementById('page-data').textContent).page : 'page';

function send(name) {
  window.goatcounter.count({ path: name, title: name, event: true });
}
export function track(name) {
  if (window.goatcounter?.count) send(name);
  else queue.push(name);
}
const gc = document.querySelector('script[data-goatcounter]');
gc?.addEventListener('load', () => { while (queue.length && window.goatcounter?.count) send(queue.shift()); });

document.addEventListener('click', (e) => {
  const a = e.target.closest('a, button');
  if (!a) return;
  const named = a.closest('[data-track]');
  if (named) { track(`click-${named.getAttribute('data-track')}`); return; }
  if (a.matches('[data-palette-open]')) { track('palette-open'); return; }
  const href = a.getAttribute('href') || '';
  if (/\.pdf$/.test(href)) track(`resume-${page}`);
  else if (href.startsWith('mailto:')) track(`email-${page}`);
  else if (/linkedin\.com/.test(href)) track('out-linkedin');
  else if (/github\.com\/pipowpi\/?$/.test(href)) track('out-github');
}, { capture: true });

// Scroll depth: report each quarter once.
const marks = [25, 50, 75, 100];
let next = 0;
function depth() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const pct = max <= 0 ? 100 : (scrollY / max) * 100;
  while (next < marks.length && pct >= marks[next] - 1) track(`scroll-${page}-${marks[next++]}`);
  if (next >= marks.length) removeEventListener('scroll', onScroll);
}
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; depth(); });
}
addEventListener('scroll', onScroll, { passive: true });

// Home sections seen: half of the section on screen counts.
if (page === 'home' && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    track(`view-home-${en.target.id}`);
  }), { threshold: 0.5 });
  document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
}
