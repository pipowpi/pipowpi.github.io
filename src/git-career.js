// Work page Git Career Graph inspector (CareerChart.jsx).
// Loaded lazily only on pages containing [data-git-career].
export function initGitCareer() {
  const root = document.querySelector('[data-git-career]');
  if (!root) return;
  const branch = root.querySelector('[data-gi-branch]');
  const hash = root.querySelector('[data-gi-hash]');
  const year = root.querySelector('[data-gi-year]');
  const title = root.querySelector('[data-gi-title]');
  const detail = root.querySelector('[data-gi-detail]');
  const show = (node) => {
    if (!node) return;
    const tone = node.dataset.tone || 'accent';
    if (branch) { branch.textContent = node.dataset.branch; branch.style.color = `var(--${tone})`; }
    if (hash) hash.textContent = `commit ${node.dataset.hash}`;
    if (year) year.textContent = `· ${node.dataset.year}`;
    if (title) title.innerHTML = `${node.dataset.title} — <span class="font-normal text-lead">${node.dataset.role}</span>`;
    if (detail) detail.textContent = node.dataset.detail;
  };
  root.addEventListener('pointerover', (e) => show(e.target.closest('[data-git-node]')));
  root.addEventListener('focusin', (e) => show(e.target.closest('[data-git-node]')));
}
