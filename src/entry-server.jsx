import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { SITE, PAGE_META, SECTION_TONE } from './data/site.js';
import { PYTORCH_CI, XPRESSO } from './data/work.js';
import { HEAD, COURSE, PERSONAL } from './data/projects.js';
import FILES from './generated/files.json';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Every page the site has, with its output file and its relative path to the site root.
// `index: false` keeps a page out of search results and the sitemap.
export function routes(posts) {
  return [
    { page: 'home', file: 'index.html', root: '' },
    { page: 'work', file: 'work/index.html', root: '../' },
    { page: 'caseStudy', slug: 'rtx-ci', file: 'work/rtx-ci/index.html', root: '../../', title: PYTORCH_CI.title, description: 'GPU-backed CI for PyTorch on Windows, and PyTorch CI support for NVIDIA DGX Spark.' },
    { page: 'caseStudy', slug: 'xpresso', file: 'work/xpresso/index.html', root: '../../', title: XPRESSO.title, description: 'End-to-end MLOps platform for data versioning, training, serving and deployment, built from software engineer to core architect.' },
    { page: 'projects', file: 'projects/index.html', root: '../' },
    { page: 'writing', file: 'writing/index.html', root: '../' },
    { page: 'about', file: 'about/index.html', root: '../' },
    ...posts.map((p) => ({ page: 'post', slug: p.slug, file: `writing/${p.slug}/index.html`, root: '../../', title: p.title, description: p.summary, date: p.date, index: !p.draft })),
    { page: 'styleguide', file: 'styleguide/index.html', root: '../', index: false },
    { page: '404', file: '404.html', root: '/', index: false },
  ];
}

const urlOf = (route) => SITE.url + route.file.replace(/index\.html$/, '');

// Share card for each page (assets/og/<key>.png). The build copies the default card to every key;
// scripts/og.py then draws the real one from ogCards() below (CI does this on every deploy).
const HOME_LINE = 'I’ve spent eight years building software and ML systems, and now I’m going deeper into the intelligence behind them.';
const ogKey = (route) => (route.page === 'post' ? `post-${route.slug}` : route.page === 'caseStudy' ? `work-${route.slug}` : route.page);
const hasCard = (route) => !['styleguide', '404'].includes(route.page);
export function ogCards(routes) {
  return routes.filter(hasCard).map((r) => {
    const section = r.page === 'post' ? 'writing' : r.page === 'caseStudy' ? 'work' : r.page;
    return {
      key: ogKey(r),
      kicker: r.page === 'home' ? '' : r.page === 'post' ? '/writing' : r.page === 'caseStudy' ? '/work' : `/${r.page}`,
      tone: SECTION_TONE[section] || 'accent',
      title: r.page === 'home' ? HOME_LINE : (r.page === 'post' || r.page === 'caseStudy') ? r.title : PAGE_META[r.page].description,
    };
  });
}

// Structured data: who the site is about (home), and what each post is (posts).
function jsonLd(route, url) {
  if (route.page === 'home') {
    return { '@context': 'https://schema.org', '@type': 'Person', name: SITE.name, url, email: `mailto:${SITE.email}`, jobTitle: SITE.role, sameAs: [SITE.linkedin, SITE.github], alumniOf: ['Stony Brook University', 'IIT Kharagpur'] };
  }
  if (route.page === 'post') {
    return { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: route.title, description: route.description, datePublished: route.date, url, author: { '@type': 'Person', name: SITE.name, url: SITE.url } };
  }
  return null;
}

export function render(route) {
  const meta = (route.page === 'post' || route.page === 'caseStudy') ? { title: route.title, description: route.description } : PAGE_META[route.page];
  const title = meta.title === SITE.name ? SITE.name : `${meta.title} | ${SITE.name}`;
  const url = urlOf(route);
  const ld = jsonLd(route, url);
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    route.index === false ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    `<meta property="og:type" content="${route.page === 'post' || route.page === 'caseStudy' ? 'article' : 'website'}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE.url}${hasCard(route) ? `assets/og/${ogKey(route)}.png` : 'assets/img/og.png'}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}: writing" href="${route.root}writing/feed.xml">`,
    '<meta name="color-scheme" content="light dark">',
    '<meta name="theme-color" content="#0A0A0B">',
    SITE.goatcounter ? `<script data-goatcounter="https://${SITE.goatcounter}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : '',
    ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean).join('\n');
  const html = renderToString(<App page={route.page} root={route.root} slug={route.slug || null} />);
  return { html, head };
}

// What the ⌘K box can jump to (entry-client.jsx loads it on first open). Paths are from the site root.
function searchIndex(posts) {
  const items = [
    ...NAV_ITEMS,
    { title: 'Career', kind: 'Section', href: 'work/#career', keys: 'experience roles timeline promotions resume stages eras skills' },
    { title: PYTORCH_CI.title, kind: 'Case study', href: 'work/rtx-ci/', keys: 'nvidia rtx ci pytorch windows kubevirt vfio job query service' },
    { title: XPRESSO.title, kind: 'Case study', href: 'work/xpresso/', keys: 'abzooba xpresso mlops dataops' },
    { title: HEAD.title, kind: 'Project', href: `projects/#${HEAD.id}`, keys: 'smirk gnm flame 3d face' },
    ...[...COURSE, ...PERSONAL].map((p) => ({ title: p.title, kind: 'Project', href: `projects/#${p.id}`, keys: p.context })),
    ...posts.filter((p) => !p.draft).map((p) => ({ title: p.title, kind: 'Post', href: `writing/${p.slug}/`, keys: p.tags.join(' ') })),
    ...(FILES.resume ? [{ title: 'Download my resume', kind: 'File', href: SITE.resume, download: true, keys: 'cv pdf' }] : []),
    { title: 'Email me', kind: 'Contact', href: `mailto:${SITE.email}`, external: true, keys: SITE.email },
    { title: 'LinkedIn', kind: 'Link', href: SITE.linkedin, external: true },
    { title: 'GitHub', kind: 'Link', href: SITE.github, external: true },
    { title: 'Switch light or dark theme', kind: 'Action', action: 'theme', keys: 'dark light mode' },
    { title: 'Pause or play animations', kind: 'Action', action: 'motion', keys: 'motion stop' },
  ];
  return JSON.stringify(items);
}
const NAV_ITEMS = [
  { title: 'Home', kind: 'Page', href: '' },
  { title: 'Work', kind: 'Page', href: 'work/', keys: 'experience case studies' },
  { title: 'Projects', kind: 'Page', href: 'projects/' },
  { title: 'Writing', kind: 'Page', href: 'writing/', keys: 'posts blog' },
  { title: 'About', kind: 'Page', href: 'about/', keys: 'bio toolbox education' },
];

// Files that are not pages: the sitemap, robots.txt and the RSS feed of published posts.
export function extras(routes, posts) {
  const today = new Date().toISOString().slice(0, 10);
  const listed = routes.filter((r) => r.index !== false);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((r) => `  <url><loc>${urlOf(r)}</loc><lastmod>${r.date || today}</lastmod></url>`).join('\n')}
</urlset>
`;
  const robots = `User-agent: *\nAllow: /\nSitemap: ${SITE.url}sitemap.xml\n`;
  const published = posts.filter((p) => !p.draft);
  const rfc = (d) => new Date(`${d}T12:00:00Z`).toUTCString();
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(SITE.name)}: writing</title>
  <link>${SITE.url}writing/</link>
  <atom:link href="${SITE.url}writing/feed.xml" rel="self" type="application/rss+xml" />
  <description>${esc(PAGE_META.writing.description)}</description>
  <language>en</language>
${published.map((p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE.url}writing/${p.slug}/</link>
    <guid>${SITE.url}writing/${p.slug}/</guid>
    <pubDate>${rfc(p.date)}</pubDate>
    <description>${esc(p.summary)}</description>
  </item>`).join('\n')}
</channel>
</rss>
`;
  return { 'sitemap.xml': sitemap, 'robots.txt': robots, 'writing/feed.xml': feed, 'assets/search.json': searchIndex(posts) };
}
