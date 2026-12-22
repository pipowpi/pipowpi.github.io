// The ⌘K / "/" jump box. Loaded by entry-client.jsx the first time it is opened, so it costs nothing
// until then. Plain DOM, no framework. The list comes from assets/search.json (entry-server.jsx).
let dialog;
let items = [];
let shown = [];
let active = 0;
let root = '';

const norm = (s) => s.toLowerCase();
// Every typed word must appear in the title, kind or keywords. Title matches rank first.
function search(q) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  return items
    .map((it) => {
      const title = norm(it.title);
      const all = `${title} ${norm(it.kind)} ${norm(it.keys || '')}`;
      if (!words.every((w) => all.includes(w))) return null;
      const score = words.reduce((n, w) => n + (title.startsWith(w) ? 3 : title.includes(w) ? 2 : 1), 0);
      return { it, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.it);
}

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  kids.forEach((k) => n.append(k));
  return n;
}

function render() {
  const list = dialog.querySelector('.palette-list');
  const input = dialog.querySelector('input');
  list.replaceChildren(...shown.map((it, i) => el('li', {
    role: 'option', id: `palette-opt-${i}`, class: 'palette-item', 'aria-selected': i === active ? 'true' : 'false', 'data-i': i,
  }, el('span', { class: 'palette-title' }, it.title), el('span', { class: 'palette-kind' }, it.kind))));
  if (!shown.length) list.append(el('li', { class: 'palette-empty' }, 'Nothing matches. Try “ci”, “projects” or “resume”.'));
  input.setAttribute('aria-activedescendant', shown.length ? `palette-opt-${active}` : '');
  list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
}

function choose(it) {
  if (!it) return;
  close();
  if (it.action) { document.querySelector(it.action === 'theme' ? '[data-theme-toggle]' : '[data-motion-toggle]')?.click(); return; }
  const url = it.external ? it.href : root + it.href;
  if (it.download) { const a = el('a', { href: url, download: true }); document.body.append(a); a.click(); a.remove(); return; }
  if (it.href?.startsWith('mailto:')) { window.__copyEmail?.(it.href); return; }
  if (it.external) window.open(url, '_blank', 'noopener');
  else window.location.href = url;
}

function close() { if (dialog?.open) dialog.close(); }

function build() {
  const input = el('input', {
    type: 'search', name: 'q', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'palette-list', 'aria-autocomplete': 'list',
    'aria-label': 'Jump to a page, project or post', placeholder: 'Jump to a page, project or post',
    autocomplete: 'off', spellcheck: 'false', 'data-bwignore': 'true', 'data-1p-ignore': 'true', 'data-lpignore': 'true', 'data-form-type': 'other',
  });
  const list = el('ul', { id: 'palette-list', role: 'listbox', class: 'palette-list', 'aria-label': 'Results' });
  const hint = el('p', { class: 'palette-hint' }, 'Arrow keys to move, Enter to open, Esc to close');
  dialog = el('dialog', { class: 'palette', 'aria-label': 'Jump to' }, el('div', { class: 'palette-box' }, input, list, hint));
  document.body.append(dialog);
  input.addEventListener('input', () => { shown = search(input.value); active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, shown.length - 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(shown[active]); }
  });
  list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) choose(shown[Number(li.dataset.i)]); });
  list.addEventListener('mousemove', (e) => {
    const li = e.target.closest('[data-i]');
    if (li && Number(li.dataset.i) !== active) { active = Number(li.dataset.i); render(); }
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); }); // click on the backdrop
}

export async function openPalette() {
  root = JSON.parse(document.getElementById('page-data').textContent).root;
  if (!dialog) {
    build();
    try { items = await fetch(`${root}assets/search.json`).then((r) => r.json()); } catch (e) { items = []; }
  }
  const input = dialog.querySelector('input');
  input.value = '';
  shown = items;
  active = 0;
  render();
  dialog.showModal();
  input.focus();
}
