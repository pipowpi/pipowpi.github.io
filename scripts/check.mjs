#!/usr/bin/env node
// Content and consistency checks, run in CI before the build (npm run check). Fails on:
//   - career data that is malformed (bad dates, overlapping roles, unknown era or color)
//   - projects, chart rows and posts that are missing fields or name an icon or diagram that does
//     not exist
//   - a resume (resume/resume.tex) whose roles, companies, dates or graduation date disagree with
//     src/data/career.js (the drift check)
//   - one-off styles in components: arbitrary hex colors or pixel font sizes instead of tokens
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const extraPaths = (process.env.EXTRA_NODE_PATH || '').split(path.delimiter).filter(Boolean);
const require = createRequire(path.join(ROOT, 'package.json'));
const resolvePkg = (id) => require.resolve(id, { paths: [ROOT, ...extraPaths] });
const esbuild = await import(pathToFileURL(resolvePkg('esbuild')).href);

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

// ---- Load the data modules (bundled, so JSX and JSON imports work).
const generated = path.join(ROOT, 'src/generated');
for (const [f, v] of [['posts.json', '[]'], ['upcoming.json', '[]'], ['files.json', '{"resume":false}'], ['build.json', '{"ci":false,"date":"2026-01-01","sha":""}']]) {
  if (!fs.existsSync(path.join(generated, f))) { fs.mkdirSync(generated, { recursive: true }); fs.writeFileSync(path.join(generated, f), v); }
}
const entry = `
export * as career from './src/data/career.js';
export { CAREER, ERAS } from './src/data/work.js';
export { HEAD, COURSE, PERSONAL } from './src/data/projects.js';
export { ICON_NAMES } from './src/components/ui.jsx';
export { DIAGRAM_NAMES } from './src/components/Diagrams.jsx';
`;
const out = path.join(os.tmpdir(), `portfolio-check-${process.pid}.mjs`);
await esbuild.build({
  stdin: { contents: entry, resolveDir: ROOT, loader: 'js' },
  bundle: true, format: 'esm', platform: 'node', outfile: out, jsx: 'automatic', logLevel: 'error',
  nodePaths: [path.join(ROOT, 'node_modules'), ...extraPaths],
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
const data = await import(pathToFileURL(out).href);
fs.rmSync(out, { force: true });
const { career, CAREER, ERAS, HEAD, COURSE, PERSONAL, ICON_NAMES, DIAGRAM_NAMES } = data;
const TONES = ['pink', 'teal', 'coral', 'lime', 'accent', 'ink'];
const YM = /^\d{4}-(0[1-9]|1[0-2])$/;

// ---- Career
const ids = new Set();
career.ROLES.forEach((r, i) => {
  const at = `career.js ROLES[${i}] (${r.id})`;
  if (ids.has(r.id)) fail(at, 'duplicate id');
  ids.add(r.id);
  for (const k of ['title', 'org', 'from', 'to', 'era']) if (!r[k]) fail(at, `missing ${k}`);
  if (!YM.test(r.from) || !YM.test(r.to)) fail(at, 'dates must be YYYY-MM');
  if (r.from > r.to) fail(at, 'starts after it ends');
  if (!career.ERA_TONE[r.era]) fail(at, `unknown era ${r.era}`);
  const prev = career.ROLES[i - 1];
  if (prev && r.from <= prev.to) fail(at, `overlaps ${prev.id}`);
});
for (const [era, t] of Object.entries(career.ERA_TONE)) if (!TONES.includes(t)) fail(`career.js ERA_TONE.${era}`, `unknown color ${t}`);

// ---- Chart rows, eras, projects
CAREER.forEach((r) => {
  if (!TONES.includes(r.tone)) fail(`work.js CAREER (${r.title})`, `unknown color ${r.tone}`);
  (r.cues || []).forEach((c) => { if (!ICON_NAMES.includes(c)) fail(`work.js CAREER (${r.title})`, `unknown icon ${c}`); });
  if (r.kind !== 'next' && !r.href) fail(`work.js CAREER (${r.title})`, 'missing href');
});
ERAS.forEach((e) => { for (const k of ['id', 'years', 'title', 'role', 'work', 'skills']) if (!e[k] || (Array.isArray(e[k]) && !e[k].length)) fail(`work.js ERAS (${e.id})`, `missing ${k}`); });
const projectIds = new Set();
[HEAD, ...COURSE, ...PERSONAL].forEach((p) => {
  const at = `projects.js (${p.id})`;
  if (projectIds.has(p.id)) fail(at, 'duplicate id');
  projectIds.add(p.id);
  for (const k of ['id', 'title', 'status', 'icon']) if (!p[k]) fail(at, `missing ${k}`);
  if (!['live', 'planned', 'done'].includes(p.status)) fail(at, `status must be live, planned or done, not ${p.status}`);
  if (p.tone && !TONES.includes(p.tone)) fail(at, `unknown color ${p.tone}`);
  if (!ICON_NAMES.includes(p.icon)) fail(at, `unknown icon ${p.icon}`);
  if (p.diagram && !DIAGRAM_NAMES.includes(p.diagram)) fail(at, `unknown diagram ${p.diagram}`);
});

// ---- Posts (front matter)
const postDir = path.join(ROOT, 'content/posts');
for (const name of fs.readdirSync(postDir).filter((n) => n.endsWith('.md'))) {
  const raw = fs.readFileSync(path.join(postDir, name), 'utf8');
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
  const at = `content/posts/${name}`;
  if (!m) { fail(at, 'missing front matter'); continue; }
  const meta = Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]).filter(([k]) => k));
  for (const k of ['title', 'summary', 'date', 'tags']) if (!meta[k]) fail(at, `missing ${k}`);
  if (meta.date && !/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) fail(at, 'date must be YYYY-MM-DD');
  if (meta.diagram && !DIAGRAM_NAMES.includes(meta.diagram)) fail(at, `unknown diagram ${meta.diagram}`);
  if (meta.diagram && !meta.caption) fail(at, 'a diagram needs a caption');
}

// ---- Resume drift: every resume role matches career.js, and every career.js role is on the resume.
const tex = fs.readFileSync(path.join(ROOT, 'resume/resume.tex'), 'utf8');
const expSection = tex.slice(tex.indexOf('\\section{Experience}'), tex.indexOf('\\section', tex.indexOf('\\section{Experience}') + 10));
const entries = [...expSection.matchAll(/\\resumeSubheading\s*\{([^}]*)\}\{([^}]*)\}\s*\{([^}]*)\}\{([^}]*)\}/g)]
  .map(([, org, dates, title]) => ({ org: org.trim(), dates: dates.trim(), titles: title.split(',').map((t) => t.trim()) }));
const onResume = new Set();
const sameOrg = (a, b) => {
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  return al.startsWith(bl) || bl.startsWith(al);
};
entries.forEach((e) => {
  const roles = e.titles.map((t) => career.ROLES.find((r) => r.title === t && sameOrg(e.org, r.org)));
  if (roles.some((r) => !r)) { fail('resume.tex', `"${e.titles.join(', ')}" at ${e.org} is not a role in career.js`); return; }
  roles.forEach((r) => onResume.add(r.id));
  const from = roles.map((r) => r.from).sort()[0];
  const to = roles.map((r) => r.to).sort().at(-1);
  const want = `${career.monthLabel(from)} - ${career.monthLabel(to)}`;
  if (e.dates !== want) fail('resume.tex', `${e.org}, ${e.titles.join(', ')}: dates are "${e.dates}", career.js says "${want}"`);
});
career.ROLES.forEach((r) => { if (!onResume.has(r.id)) fail('resume.tex', `missing role ${r.title} at ${r.org}`); });
const grad = `Expected ${career.monthLabel(career.STUDY.to)}`;
if (!tex.includes(grad)) fail('resume.tex', `graduation should read "${grad}"`);

// ---- One-off styles in components
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(path.join(ROOT, 'src')).filter((f) => f.endsWith('.jsx'))) {
  const rel = path.relative(ROOT, f);
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/\[#[0-9a-fA-F]{3,8}\]/.test(line)) fail(`${rel}:${i + 1}`, 'arbitrary hex color; use a color token');
    if (/(?<![\w-])text-\[\d+(\.\d+)?px\]/.test(line)) fail(`${rel}:${i + 1}`, 'pixel font size; use the type scale (text-caption ... text-display)');
    if (/(color|background(-color)?):\s*['"]?#[0-9a-fA-F]{3,8}/.test(line)) fail(`${rel}:${i + 1}`, 'inline hex color; use a color token');
  });
}

// ---- Writing hygiene: forbid em dashes and prose semicolons in site copy and posts
for (const f of walk(path.join(ROOT, 'src/data')).filter((f) => f.endsWith('.js'))) {
  const rel = path.relative(ROOT, f);
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//')) return;
    if (/\u2014| \u2013 /.test(line)) fail(`${rel}:${i + 1}`, 'avoid em dashes in portfolio copy');
    for (const m of line.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
      const str = m[2].replace(/&[a-zA-Z0-9#]+;/g, '');
      if (/;\s/.test(str)) fail(`${rel}:${i + 1}`, 'avoid prose semicolons in portfolio copy');
    }
  });
}
for (const name of fs.readdirSync(postDir).filter((n) => n.endsWith('.md'))) {
  const rel = `content/posts/${name}`;
  fs.readFileSync(path.join(postDir, name), 'utf8').split('\n').forEach((line, i) => {
    if (/\u2014| \u2013 /.test(line)) fail(`${rel}:${i + 1}`, 'avoid em dashes in post copy');
    const clean = line.replace(/`[^`]*`/g, '').replace(/&[a-zA-Z0-9#]+;/g, '');
    if (/;\s/.test(clean)) fail(`${rel}:${i + 1}`, 'avoid prose semicolons in post copy');
  });
}

// ---- Scene contrast: every Home project scene's text and link colors pass WCAG AA (4.5:1) on its
// background, in both themes.
{
  const css = fs.readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8');
  const lum = (hex) => {
    const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => m - n); return (y + 0.05) / (x + 0.05); };
  for (const theme of ['dark', 'light']) {
    const block = css.match(new RegExp(`\\[data-theme="${theme}"\\][^{]*\\{([^}]*)\\}`))?.[1] || '';
    const v = (name) => block.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))?.[1];
    for (const hue of ['teal', 'lime', 'coral']) {
      const bg = v(`scene-${hue}-bg`);
      if (!bg) { fail(`styles.css ${theme}`, `missing --scene-${hue}-bg`); continue; }
      for (const [name, color] of [['ink', v(`scene-${hue}-ink`)], ['lead', v(`scene-${hue}-lead`)], ['kicker', v(`scene-${hue}-kicker`)], ['link', v('scene-link')]]) {
        if (!color) fail(`styles.css ${theme}`, `missing scene ${hue} ${name} color`);
        else if (ratio(color, bg) < 4.5) fail(`styles.css ${theme}`, `scene ${hue} ${name} contrast ${ratio(color, bg).toFixed(2)} is under 4.5`);
      }
    }
  }
}

if (errors.length) {
  console.error(`Checks failed (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`Checks passed: ${career.ROLES.length} roles, ${projectIds.size} projects, ${entries.length} resume entries, data and styles.`);
