// Runs on every page. Plain JavaScript only (no React), so pages without islands stay light.
// React and the island components are loaded on demand from hydrate.jsx.
// Page-specific modules (terrain.js, git-career.js) are loaded only when their element exists.
const html = document.documentElement;

// ---- Theme: follows the system setting (boot script in build.mjs) until the visitor uses the toggle,
// which is remembered in localStorage.
function setTheme(next) {
  html.setAttribute('data-theme', next);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', next === 'dark' ? '#0C1210' : '#FBFBF9'));
  syncThemeButtons();
}
function savedTheme() {
  try { return localStorage.getItem('gkk-theme'); } catch (e) { return null; }
}
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
  if (!savedTheme()) setTheme(e.matches ? 'light' : 'dark');
});

function syncThemeButtons() {
  const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
    b.setAttribute('aria-label', `Switch to ${next} mode`);
    b.title = `Switch to ${next} mode`;
  });
}

// ---- Motion toggle: pauses every animation on the site, remembered in localStorage.
function syncMotionButtons() {
  const off = html.getAttribute('data-motion') === 'off';
  document.querySelectorAll('[data-motion-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(off));
    const label = b.querySelector('.motion-label');
    if (label) label.textContent = off ? 'Play animations' : 'Pause animations';
  });
}

function store(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
}

// ---- Opt-in Inspect / X-Ray overlay (Shift+X or footer "Inspect" button).
// Zero overhead when off; shows layout boundaries, viewport, theme, live FPS and build commit when on.
let xrayRaf = 0;
let xrayHud = null;
function syncXrayButtons() {
  const on = html.getAttribute('data-xray') === 'on';
  document.querySelectorAll('[data-xray-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Inspect: on' : 'Inspect';
  });
}
function toggleXray(force) {
  const next = typeof force === 'boolean' ? force : html.getAttribute('data-xray') !== 'on';
  if (next) html.setAttribute('data-xray', 'on');
  else html.removeAttribute('data-xray');
  syncXrayButtons();

  if (!next) {
    cancelAnimationFrame(xrayRaf);
    xrayRaf = 0;
    xrayHud?.remove();
    xrayHud = null;
    return;
  }

  if (!xrayHud) {
    xrayHud = document.createElement('aside');
    xrayHud.className = 'xray-hud';
    xrayHud.setAttribute('aria-label', 'Page inspector telemetry');
    document.body.appendChild(xrayHud);
  }
  const sha = document.querySelector('footer[data-build-sha]')?.dataset.buildSha || 'local';
  let frames = 0;
  let last = performance.now();
  let fps = 60;
  const renderHud = () => {
    if (!xrayHud) return;
    const theme = html.getAttribute('data-theme') || 'dark';
    const motion = html.getAttribute('data-motion') === 'off' ? 'paused' : 'live';
    xrayHud.innerHTML = `<span class="xray-dot" aria-hidden="true"></span><span>${window.innerWidth}×${window.innerHeight}</span><span>·</span><span>${fps} fps</span><span>·</span><span>${theme}</span><span>·</span><span>${motion}</span><span>·</span><span>${sha}</span><button type="button" data-xray-toggle class="xray-close" aria-label="Close inspector">×</button>`;
  };
  renderHud();
  const tick = (now) => {
    frames += 1;
    if (now - last >= 500) {
      fps = Math.round((frames * 1000) / (now - last));
      frames = 0;
      last = now;
      renderHud();
    }
    xrayRaf = requestAnimationFrame(tick);
  };
  xrayRaf = requestAnimationFrame(tick);
}

// ---- Direct copy-to-clipboard for all mailto: links (never launches an unwanted mail client).
let copyToast = null;
let copyTimer = 0;
function copyEmail(email) {
  const clean = email.replace(/^mailto:/i, '').split('?')[0];
  const done = () => {
    if (!copyToast) {
      copyToast = document.createElement('div');
      copyToast.className = 'copy-toast';
      copyToast.setAttribute('role', 'status');
      copyToast.setAttribute('aria-live', 'polite');
      document.body.appendChild(copyToast);
    }
    copyToast.textContent = `Copied ${clean}`;
    copyToast.dataset.show = '1';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { if (copyToast) copyToast.dataset.show = '0'; }, 2000);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(clean).then(done).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = clean; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove(); done();
    });
  } else {
    const ta = document.createElement('textarea');
    ta.value = clean; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove(); done();
  }
}
window.__copyEmail = copyEmail;

function selectShiftState(btn) {
  const deck = btn?.closest('[data-shift-deck]');
  if (!deck) return;
  const state = btn.dataset.shiftBtn;
  deck.dataset.shiftState = state;
  deck.querySelectorAll('[data-shift-btn]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b === btn));
  });
}

document.addEventListener('click', (e) => {
  const mailLink = e.target.closest('a[href^="mailto:"]');
  if (mailLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    copyEmail(mailLink.getAttribute('href') || '');
    return;
  }
  const shiftBtn = e.target.closest('[data-shift-btn]');
  if (shiftBtn) { selectShiftState(shiftBtn); return; }
  const stackLens = e.target.closest('[data-stack-lens]');
  if (stackLens) {
    const scope = stackLens.closest('[data-stack-scope]');
    if (scope) {
      scope.querySelectorAll('[data-stack-lens]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === stackLens));
      });
      applyStackFilter(scope);
    }
    return;
  }
  const theme = e.target.closest('[data-theme-toggle]');
  if (theme) {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    store('gkk-theme', next);
    setTheme(next);
    return;
  }
  const motion = e.target.closest('[data-motion-toggle]');
  if (motion) {
    const off = html.getAttribute('data-motion') !== 'off';
    if (off) html.setAttribute('data-motion', 'off'); else html.removeAttribute('data-motion');
    store('gkk-motion', off ? 'off' : 'on');
    syncMotionButtons();
    restartDiagrams();
    return;
  }
  const xray = e.target.closest('[data-xray-toggle]');
  if (xray) { toggleXray(); return; }
  const palette = e.target.closest('[data-palette-open]');
  if (palette) { openPalette(); return; }
  const stepBtn = e.target.closest('[data-step-btn]');
  if (stepBtn) {
    const fig = stepBtn.closest('figure');
    const motif = fig?.querySelector('.motif[data-steps]');
    if (motif) {
      motif.dataset.manual = '1';
      stopDiagram(motif, false);
      setDiagramStep(motif, stepBtn.dataset.stepBtn);
    }
    return;
  }
  const smirkTab = e.target.closest('[data-smirk-tab]');
  if (smirkTab) {
    const strip = smirkTab.closest('[data-smirk-strip]');
    if (strip) {
      const id = smirkTab.dataset.smirkTab;
      strip.querySelectorAll('[data-smirk-tab]').forEach((b) => {
        const on = b === smirkTab;
        b.setAttribute('aria-selected', String(on));
        b.setAttribute('aria-pressed', String(on));
      });
      strip.querySelectorAll('[data-smirk-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.smirkPanel !== id;
      });
    }
    return;
  }
  const smirkView = e.target.closest('[data-smirk-view-btn]');
  if (smirkView) {
    const strip = smirkView.closest('[data-smirk-strip]');
    if (strip) {
      const mode = smirkView.dataset.smirkViewBtn;
      strip.dataset.smirkView = mode;
      strip.querySelectorAll('[data-smirk-view-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b === smirkView)));
      strip.querySelectorAll('[data-smirk-grid]').forEach((g) => { g.hidden = mode !== 'grid'; });
      strip.querySelectorAll('[data-smirk-wipe]').forEach((w) => { w.hidden = mode !== 'wipe'; });
    }
    return;
  }
  const memBtn = e.target.closest('[data-mem-stage]');
  if (memBtn) {
    const box = memBtn.closest('[data-mem-scrubber]');
    if (box) {
      box.querySelectorAll('[data-mem-stage]').forEach((b) => b.setAttribute('aria-pressed', String(b === memBtn)));
      const bar = box.querySelector('[data-mem-bar]');
      if (bar && memBtn.dataset.memScale) bar.style.transform = `scaleX(${memBtn.dataset.memScale})`;
      const res = box.querySelector('[data-mem-resident]');
      if (res && memBtn.dataset.memRes) res.textContent = memBtn.dataset.memRes;
      const dsk = box.querySelector('[data-mem-disk]');
      if (dsk && memBtn.dataset.memDsk) dsk.textContent = memBtn.dataset.memDsk;
    }
    return;
  }
  const showmeMode = e.target.closest('[data-showme-mode-btn]');
  if (showmeMode) {
    const chart = showmeMode.closest('[data-showme-chart]');
    if (chart) {
      const mode = showmeMode.dataset.showmeModeBtn;
      chart.dataset.showmeMode = mode;
      chart.querySelectorAll('[data-showme-mode-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b === showmeMode)));
      const note = chart.querySelector('[data-showme-note]');
      if (note && showmeMode.dataset.modeNote) note.textContent = showmeMode.dataset.modeNote;
    }
    return;
  }
  const domFilter = e.target.closest('[data-project-domain-filter]');
  if (domFilter) {
    const domain = domFilter.dataset.projectDomainFilter;
    document.querySelectorAll('[data-project-domain-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === domFilter)));
    const items = [...document.querySelectorAll('[data-project-item]')];
    let shown = 0;
    items.forEach((el) => {
      const match = domain === 'all' || el.dataset.projectDomain === domain;
      el.hidden = !match;
      if (match) shown += 1;
    });
    document.querySelectorAll('[data-project-tier]').forEach((tier) => {
      if (tier.matches('[data-project-item]')) return;
      const anyVisible = [...tier.querySelectorAll('[data-project-item]')].some((el) => !el.hidden);
      tier.hidden = !anyVisible;
    });
    const countEl = document.querySelector('[data-project-count]');
    if (countEl) countEl.textContent = `Showing ${shown} of ${items.length} builds`;
    return;
  }
  const riscvBtn = e.target.closest('[data-riscv-cycle]');
  if (riscvBtn) {
    const trace = riscvBtn.closest('[data-riscv-trace]');
    if (trace) {
      const idx = riscvBtn.dataset.riscvCycle;
      trace.dataset.activeCycle = idx;
      trace.querySelectorAll('[data-riscv-cycle]').forEach((b) => b.setAttribute('aria-pressed', String(b === riscvBtn)));
      trace.querySelectorAll('[data-riscv-cell]').forEach((cell) => { cell.dataset.active = cell.dataset.riscvCell === idx ? '1' : '0'; });
      const readout = trace.querySelector('[data-riscv-readout]');
      if (readout && riscvBtn.dataset.cycleNote) readout.textContent = riscvBtn.dataset.cycleNote;
    }
    return;
  }
  const clps = e.target.closest('[data-clps]');
  if (clps) {
    const box = clps.parentElement;
    const open = !box.hasAttribute('data-open');
    box.toggleAttribute('data-open', open);
    clps.setAttribute('aria-expanded', String(open));
    clps.querySelector('.clps-text').textContent = `${open ? 'Hide' : 'Show'} ${clps.dataset.label}`;
    clps.querySelector('.clps-sign').textContent = open ? '−' : '+';
  }
});
function applyStackFilter(scope) {
  const active = scope.querySelector('[data-stack-lens][aria-pressed="true"]');
  const id = active?.dataset.stackLens || 'all';
  const domains = (active?.dataset.lensDomains || '').split(',').filter(Boolean);
  const q = (scope.querySelector('[data-stack-search]')?.value || '').trim().toLowerCase();
  const items = [...scope.querySelectorAll('[data-stack-domain]')];
  let shown = 0;
  items.forEach((el) => {
    const lensOk = id === 'all' || !domains.length || domains.includes(el.dataset.stackDomain);
    const textOk = !q || (el.dataset.stackText || '').includes(q);
    const match = lensOk && textOk;
    el.hidden = !match;
    if (match) shown += 1;
    el.querySelectorAll('[data-tool-chip]').forEach((chip) => {
      if (!q) delete chip.dataset.toolMatch;
      else chip.dataset.toolMatch = (chip.dataset.toolChip || '').includes(q) ? '1' : '0';
    });
  });
  const countEl = scope.querySelector('[data-stack-count]');
  if (countEl) {
    countEl.textContent = shown ? `Showing ${shown} of ${items.length} domains` : `No matching tools for “${q}”`;
  }
}

document.addEventListener('input', (e) => {
  const slider = e.target.closest('[data-smirk-slider]');
  if (slider) {
    const stage = slider.closest('.smirk-wipe-stage');
    if (stage) stage.style.setProperty('--wipe', `${slider.value}%`);
    return;
  }
  const stackSearch = e.target.closest('[data-stack-search]');
  if (stackSearch) {
    const scope = stackSearch.closest('[data-stack-scope]');
    if (scope) applyStackFilter(scope);
  }
});
syncThemeButtons();
syncMotionButtons();
syncXrayButtons();

if (!/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) {
  document.querySelectorAll('[data-kbd-hint]').forEach((k) => { k.textContent = 'Ctrl K'; });
}
function openPalette() { import('./palette.js').then((m) => m.openPalette()); }
document.addEventListener('keydown', (e) => {
  const shiftBtn = e.target.closest('[data-shift-btn]');
  if (shiftBtn && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const btns = [...shiftBtn.closest('[data-shift-deck]').querySelectorAll('[data-shift-btn]')];
    const idx = btns.indexOf(shiftBtn);
    const next = btns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
    if (next) { e.preventDefault(); selectShiftState(next); next.focus(); }
    return;
  }
  const typing = e.target.closest('input, textarea, select, [contenteditable]');
  if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.shiftKey && e.key.toLowerCase() === 'x') {
    e.preventDefault();
    toggleXray();
    return;
  }
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) {
    e.preventDefault();
    openPalette();
  }
});

if (document.querySelector('script[data-goatcounter]')) import('./analytics.js');
document.querySelectorAll('[data-scroll-end]').forEach((el) => { el.scrollLeft = el.scrollWidth; });

const spy = document.querySelector('nav[data-spy]');
if (spy) {
  const items = [...spy.querySelectorAll('a[href^="#"]')]
    .map((a) => ({ id: a.getAttribute('href').slice(1), a, sec: document.getElementById(a.getAttribute('href').slice(1)) }))
    .filter((x) => x.sec);
  if (items.length) {
    let raf = 0;
    const syncSpy = () => {
      raf = 0;
      spy.toggleAttribute('data-stuck', spy.getBoundingClientRect().top <= 66);
      const offset = 150;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = items[0].id;
      if (atBottom) {
        current = items[items.length - 1].id;
      } else {
        for (const it of items) {
          if (it.sec.getBoundingClientRect().top <= offset) current = it.id;
        }
      }
      items.forEach(({ a, id }) => (id === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(syncSpy); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('hashchange', onScroll);
    syncSpy();
  }
}

const LOOPS = '.rot, .ping, .busy-fill, .tline, .conn, .mt-spin, .mt-scan, .tassel, .door-glow, .terrain-trail-comet, [class*="animate-"]';
let watchLoops = () => {};
if ('IntersectionObserver' in window) {
  const kids = new Map();
  const shown = new Map();
  const seen = new WeakSet();
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      shown.set(en.target, en.isIntersecting);
      kids.get(en.target).forEach((el) => el.toggleAttribute('data-paused', !en.isIntersecting));
    }
  });
  watchLoops = () => document.querySelectorAll(LOOPS).forEach((el) => {
    if (seen.has(el)) return;
    seen.add(el);
    const host = el.closest('.motif, .hero-stage') || el.parentElement;
    if (!kids.has(host)) { kids.set(host, new Set()); io.observe(host); }
    kids.get(host).add(el);
    if (shown.has(host)) el.toggleAttribute('data-paused', !shown.get(host));
  });
  requestAnimationFrame(watchLoops);
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduceMotion.matches || html.getAttribute('data-motion') === 'off';
reduceMotion.addEventListener?.('change', () => { restartDiagrams(); });

const timers = new Map();
function syncDiagramButtons(el) {
  const fig = el.closest('figure');
  if (!fig) return;
  fig.querySelectorAll('[data-step-btn]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.stepBtn === el.dataset.step));
  });
}
function setDiagramStep(el, step) {
  el.dataset.step = String(step);
  syncDiagramButtons(el);
}
function stopDiagram(el, rest) {
  clearInterval(timers.get(el));
  timers.delete(el);
  if (rest) setDiagramStep(el, el.dataset.rest);
}
function startDiagram(el) {
  if (timers.has(el) || still() || el.dataset.manual === '1' || el.dataset.noAuto === '1') return;
  const n = Number(el.dataset.steps);
  const cadence = Math.max(Number(el.dataset.ms) || 1600, 2200);
  timers.set(el, setInterval(() => {
    if (!el.isConnected) { stopDiagram(el); dio.unobserve(el); return; }
    setDiagramStep(el, (Number(el.dataset.step) + 1) % n);
  }, cadence));
}
const dio = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => entries.forEach((en) => (en.isIntersecting ? startDiagram(en.target) : stopDiagram(en.target))))
  : null;
const watched = new WeakSet();
function watchDiagrams() {
  if (!dio) return;
  document.querySelectorAll('.motif[data-steps]').forEach((el) => {
    if (!watched.has(el)) { watched.add(el); dio.observe(el); }
  });
}
function restartDiagrams() {
  if (!dio) return;
  document.querySelectorAll('.motif[data-steps]').forEach((el) => {
    delete el.dataset.manual;
    stopDiagram(el, still());
    dio.unobserve(el);
    dio.observe(el);
  });
}
watchDiagrams();
let pending = false;
new MutationObserver((muts) => {
  if (pending || !muts.some((m) => m.addedNodes.length)) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; watchDiagrams(); watchLoops(); });
}).observe(document.getElementById('root'), { childList: true, subtree: true });

const islands = [...document.querySelectorAll('[data-island]')];
if (islands.length) {
  const hydrate = (els) => import('./hydrate.jsx').then((m) => m.hydrateIslands(els));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const near = entries.filter((en) => en.isIntersecting).map((en) => en.target);
      if (!near.length) return;
      near.forEach((el) => io.unobserve(el));
      hydrate(near);
    }, { rootMargin: '300px 0px' });
    islands.forEach((el) => { io.observe(el.firstElementChild || el); });
  } else hydrate(islands);
}

// ---- Home Hero 3D WebGL2 Career Terrain (loaded only on Home, after load so LCP paints first).
if (document.querySelector('[data-terrain-hero]')) {
  const startTerrain = () => requestAnimationFrame(() => setTimeout(() => {
    import('./terrain.js').then((m) => m.initCareerTerrain(still, html));
  }, 0));
  // Desktop only: phones and tablets get the static path, so the WebGL terrain never starts there.
  const desk = window.matchMedia('(min-width: 1024px)');
  const startWhenDesktop = () => {
    if (desk.matches) { startTerrain(); return; }
    const onChange = () => { if (desk.matches) { desk.removeEventListener('change', onChange); startTerrain(); } };
    desk.addEventListener('change', onChange);
  };
  if (document.readyState === 'complete') startWhenDesktop();
  else window.addEventListener('load', startWhenDesktop, { once: true });
}

// ---- Work page Git Career Graph inspector (loaded only on Work).
if (document.querySelector('[data-git-career]')) {
  import('./git-career.js').then((m) => m.initGitCareer());
}

// ---- Interactive WebGL2 FLAME vs. GNM head mesh viewer (lazy-loaded on demand).
function initHeadViewers(scope = document) {
  const viewers = [...scope.querySelectorAll('[data-head-viewer]')].filter((el) => !el.closest('[hidden]'));
  if (!viewers.length) return;
  import('./head-viewer.js').then((m) => viewers.forEach((v) => m.mountHeadViewer(v, html)));
}
initHeadViewers();

// ---- Projects page: shared-element zoom transition into <dialog data-project-dialog> with URL hash sync.
function initProjectZoom() {
  const dialog = document.querySelector('[data-project-dialog]');
  const body = dialog?.querySelector('[data-project-dialog-body]');
  const vault = document.querySelector('[data-project-vault]');
  if (!dialog || !body || !vault) return;

  const cards = [...document.querySelectorAll('[data-project-card]')];
  const allIds = cards.map((c) => c.dataset.projectCard);
  const activeIds = () => {
    const visible = cards.filter((c) => !c.closest('[hidden]')).map((c) => c.dataset.projectCard);
    return visible.length ? visible : allIds;
  };
  const prevBtn = dialog.querySelector('[data-project-prev]');
  const nextBtn = dialog.querySelector('[data-project-next]');
  const hud = dialog.querySelector('[data-project-hud]');
  const progress = dialog.querySelector('[data-project-progress]');
  let activeId = null;
  let opener = null;

  const syncHash = (id) => {
    const nextUrl = id ? `${location.pathname}${location.search}#${id}` : `${location.pathname}${location.search}`;
    if (`${location.pathname}${location.search}${location.hash}` !== nextUrl) {
      history.replaceState(null, '', nextUrl);
    }
  };

  const withTransition = (fn) => {
    if (!still() && typeof document.startViewTransition === 'function') {
      return document.startViewTransition(fn);
    }
    fn();
    return null;
  };

  const clearNames = () => {
    dialog.style.viewTransitionName = '';
    cards.forEach((c) => { c.style.viewTransitionName = ''; });
  };

  const mountDetail = (id) => {
    const existing = body.querySelector('[data-project-detail]');
    if (existing) vault.appendChild(existing);
    const next = vault.querySelector(`[data-project-detail="${id}"]`);
    if (next) body.appendChild(next);
    activeId = id;
    syncHash(id);
    body.scrollTop = 0;
    const list = activeIds().includes(id) ? activeIds() : allIds;
    const idx = list.indexOf(id);
    if (prevBtn) prevBtn.disabled = list.length <= 1;
    if (nextBtn) nextBtn.disabled = list.length <= 1;
    dialog.dataset.activeIndex = String(idx);
    if (hud && idx >= 0) {
      const title = next?.querySelector('[data-detail-title]')?.textContent?.trim() || '';
      hud.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}${title ? ` · ${title}` : ''}`;
    }
    if (progress && idx >= 0) {
      progress.style.transform = `scaleX(${(idx + 1) / Math.max(list.length, 1)})`;
    }
    watchDiagrams();
    watchLoops();
    requestAnimationFrame(() => initHeadViewers(body));
  };

  const openProject = (id, trigger) => {
    if (!id || activeId === id) return;
    const card = document.querySelector(`[data-project-card="${id}"]`);
    opener = trigger || card;
    if (card && !dialog.open) card.style.viewTransitionName = 'project-sheet';
    const vt = withTransition(() => {
      if (card) card.style.viewTransitionName = '';
      mountDetail(id);
      if (!dialog.open) dialog.showModal();
      dialog.style.viewTransitionName = 'project-sheet';
    });
    if (vt?.finished) vt.finished.finally(clearNames);
    else clearNames();
  };

  const closeProject = () => {
    if (!dialog.open) return;
    const targetCard = activeId ? document.querySelector(`[data-project-card="${activeId}"]`) : null;
    dialog.style.viewTransitionName = 'project-sheet';
    const vt = withTransition(() => {
      dialog.style.viewTransitionName = '';
      dialog.close();
      const existing = body.querySelector('[data-project-detail]');
      if (existing) vault.appendChild(existing);
      activeId = null;
      syncHash(null);
      if (targetCard) targetCard.style.viewTransitionName = 'project-sheet';
    });
    const finish = () => {
      clearNames();
      opener?.focus?.({ preventScroll: true });
      opener = null;
    };
    if (vt?.finished) vt.finished.finally(finish);
    else finish();
  };

  const stepModal = (delta) => {
    if (!activeId) return;
    const list = activeIds().includes(activeId) ? activeIds() : allIds;
    const idx = (list.indexOf(activeId) + delta + list.length) % list.length;
    mountDetail(list[idx]);
  };

  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-project-open]');
    if (openBtn) {
      openProject(openBtn.dataset.projectOpen, openBtn);
      return;
    }
    if (e.target.closest('[data-project-close]') || e.target === dialog) {
      closeProject();
      return;
    }
    if (e.target.closest('[data-project-prev]') && activeId) {
      stepModal(-1);
      return;
    }
    if (e.target.closest('[data-project-next]') && activeId) {
      stepModal(1);
    }
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeProject();
  });

  dialog.addEventListener('keydown', (e) => {
    if (!dialog.open || !activeId) return;
    if (e.target.closest('input, textarea, select, [data-head-canvas]')) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepModal(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepModal(1);
    }
  });

  const openFromHash = () => {
    const hashId = location.hash.slice(1);
    if (hashId && allIds.includes(hashId)) {
      if (dialog.open) mountDetail(hashId);
      else openProject(hashId);
    } else if (!hashId && dialog.open) {
      closeProject();
    }
  };
  window.addEventListener('hashchange', openFromHash);
  requestAnimationFrame(openFromHash);
}
initProjectZoom();

// ---- Subtle opacity-only scroll-reveal for below-the-fold sections (zero vertical jump).
if ('IntersectionObserver' in window && !still()) {
  const sections = [...document.querySelectorAll('main section')];
  const ro = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.dataset.reveal = 'in'; ro.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -2% 0px', threshold: 0.03 });
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top > window.innerHeight * 0.92) {
      s.dataset.reveal = '';
      ro.observe(s);
    }
  });
}
