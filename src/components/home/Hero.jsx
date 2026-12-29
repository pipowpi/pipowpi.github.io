import { SITE } from '../../data/site.js';
import { HERO } from '../../data/home.js';
import { RESUME } from '../../data/assets.js';
import { Button, Icon, useHref } from '../ui.jsx';

// True 3D WebGL2 Career Terrain Hero:
// - Compact, collision-free floating pins on the 3D terrain (years, title, 1-line summary)
// - Rich tool-stack icon badges live in the normal-flow bottom dock, synced to the climb
//   so they can never overlap the 3D pins or each other at any viewport height.
const TOOL_GLYPHS = {
  cicd: <><circle cx="6" cy="5" r="2.2" /><circle cx="18" cy="5" r="2.2" /><circle cx="12" cy="19" r="2.2" /><path d="M6 7.2V11c0 3 6 3 6 5.8M18 7.2V11c0 3-6 3-6 5.8" /></>,
  dvc: <><circle cx="6" cy="18" r="2.2" /><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="8" r="2.2" /><path d="M6 8.2v7.6M6 15.8c0-4 12-3 12-5.6" /></>,
  docker: <><rect x="3" y="10" width="18" height="9" rx="2" /><path d="M7 13v3M12 13v3M17 13v3M6 10V6h12v4" /></>,
  python: <><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H8a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2" /><circle cx="10.5" cy="5.5" r=".7" fill="currentColor" stroke="none" /><circle cx="13.5" cy="18.5" r=".7" fill="currentColor" stroke="none" /></>,
  k8s: <><polygon points="12,3 19.5,7.5 19.5,16.5 12,21 4.5,16.5 4.5,7.5" /><circle cx="12" cy="12" r="2.5" /><path d="M12 3v6.5M12 14.5V21M4.5 7.5l5.3 3.1M14.2 13.4l5.3 3.1M19.5 7.5l-5.3 3.1M9.8 13.4L4.5 16.5" /></>,
  bolt: <path d="M13 3L5 14h6l-1 7 9-11h-6z" />,
  onnx: <><circle cx="6" cy="12" r="2.2" /><circle cx="18" cy="7" r="2.2" /><circle cx="18" cy="17" r="2.2" /><path d="M8.2 11l7.6-3.2M8.2 13l7.6 3.2" /></>,
  storage: <><ellipse cx="12" cy="6" rx="7.5" ry="2.8" /><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" /></>,
  gpu: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="8.5" cy="12" r="2.6" /><circle cx="15.5" cy="12" r="2.6" /><path d="M6 18v2.5M11 18v2.5M16 18v2.5" /></>,
  sys: <><rect x="3.5" y="4" width="17" height="6.5" rx="1.5" /><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5" /><circle cx="7" cy="7.2" r=".9" fill="currentColor" stroke="none" /><circle cx="7" cy="16.7" r=".9" fill="currentColor" stroke="none" /><path d="M11 7.2h6M11 16.7h6" /></>,
  win: <><rect x="3.5" y="4" width="7.2" height="7.2" rx="1" /><rect x="13.3" y="4" width="7.2" height="7.2" rx="1" /><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1" /><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1" /></>,
  virt: <><path d="M12 3l8.5 4.5L12 12 3.5 7.5z" /><path d="M3.5 12l8.5 4.5 8.5-4.5M3.5 16.5L12 21l8.5-4.5" /></>,
  shield: <><path d="M12 3l7.5 3v5.5c0 4.4-3.2 7.8-7.5 9-4.3-1.2-7.5-4.6-7.5-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  torch: <path d="M12 3c2.5 3.5 5 6.2 5 10a5 5 0 1 1-10 0c0-2.5 1.4-4.5 2.8-6.2l.8 2.4c.6-1.9 1-4.1 1.4-6.2z" />,
  vlm: <><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.6" /></>,
  agent: <><circle cx="12" cy="5.5" r="2.3" /><circle cx="5.5" cy="17.5" r="2.3" /><circle cx="18.5" cy="17.5" r="2.3" /><path d="M10.8 7.5L6.7 15.5M13.2 7.5l4.1 8M7.8 17.5h8.4" /></>,
  mesh: <><polygon points="12,3 20,9.5 17,19.5 7,19.5 4,9.5" /><path d="M12 3v16.5M4 9.5l16 0M4 9.5l8 3.5 8-3.5M7 19.5l5-6.5 5 6.5" /></>,
  cpu: <><rect x="6.5" y="6.5" width="11" height="11" rx="1.5" /><rect x="9.5" y="9.5" width="5" height="5" /><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" /></>,
  wave: <path d="M3 16h4V8h5v8h4V8h5" />,
};

function ToolBadge({ name, icon, idx }) {
  return (
    <span className="hero-tool" style={{ '--ti': idx }}>
      <svg viewBox="0 0 24 24" className="hero-tool-ico" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <use href={`#hg-${icon}`} />
      </svg>
      <span>{name}</span>
    </span>
  );
}

const WAYPOINTS = [
  {
    id: 'w1', tone: 'teal', u: 0.34, v: 0.70, side: 'right-below',
    years: '2017 - 2024', org: 'Abzooba', title: 'Xpresso.ai MLOps Platform',
    sub: 'Core architect for data versioning, DevOps automation and full-stack services.',
    tools: [
      { name: 'Python', icon: 'python' },
      { name: 'Kubernetes', icon: 'k8s' },
      { name: 'FastAPI', icon: 'bolt' },
      { name: 'ONNX', icon: 'onnx' },
    ],
    href: 'work/xpresso/',
  },
  {
    id: 'w2', tone: 'lime', u: 0.58, v: 0.56, side: 'right-below',
    years: '2025 - 2026', org: 'NVIDIA', title: 'GPU CI for PyTorch on Windows',
    sub: 'On-demand Windows VMs with dedicated GPUs, plus PyTorch CI support for DGX Spark.',
    tools: [
      { name: 'GPUs', icon: 'gpu' },
      { name: 'Kubernetes', icon: 'k8s' },
      { name: 'Windows VMs', icon: 'win' },
      { name: 'CI/CD', icon: 'cicd' },
    ],
    href: 'work/rtx-ci/',
  },
  {
    id: 'w3', tone: 'accent', u: 0.85, v: 0.44, side: 'left-above',
    years: '2026 - 2027', org: 'Stony Brook', title: 'Models, LLMs & Agents',
    sub: 'MS in CS: vision-language models, 3D reconstruction and agents. Where the path is now, not where it ends.',
    tools: [
      { name: 'PyTorch', icon: 'torch' },
      { name: 'VLMs', icon: 'vlm' },
      { name: 'SMIRK/GNM', icon: 'mesh' },
      { name: 'SystemVerilog', icon: 'wave' },
    ],
    href: 'projects/',
    now: true,
  },
];

export function Hero() {
  const href = useHref();
  return (
    <section className="hero-stage relative isolate flex min-h-[calc(100svh-68px)] flex-col justify-between overflow-hidden" data-terrain-hero>
      <svg className="pointer-events-none absolute size-0 overflow-hidden" aria-hidden="true">
        <defs>
          {Object.entries(TOOL_GLYPHS).map(([id, paths]) => (
            <g key={id} id={`hg-${id}`}>{paths}</g>
          ))}
        </defs>
      </svg>
      <canvas
        data-terrain-canvas
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
      <svg
        data-terrain-svg
        className="terrain-desktop-only pointer-events-none absolute inset-0 hidden h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="beam-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--field-em)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--field-em)" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="lantern-glow">
            <stop offset="0%" stopColor="var(--field-em)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--field-em)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="terrain-trail-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--field-pink)" />
            <stop offset="32%" stopColor="var(--field-teal)" />
            <stop offset="68%" stopColor="var(--field-lime)" />
            <stop offset="100%" stopColor="var(--field-em)" />
          </linearGradient>
        </defs>
        <path data-trail-glow className="terrain-trail-glow" />
        <path data-trail-core className="terrain-trail-core" />
        <path data-trail-comet className="terrain-trail-comet" />
        <path data-trail-flight className="terrain-trail-flight" />
        <path data-trail-future className="terrain-trail-future" />
        <g data-flight-tag opacity="0">
          <rect x="-26" y="-9" width="52" height="16" rx="8" fill="var(--field-sheet)" fillOpacity="0.96" stroke="var(--accent)" strokeWidth="1" strokeOpacity="0.55" />
          <text x="0" y="2" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fontWeight="600" fill="var(--accent)">IN → US</text>
        </g>
        <g data-next-tag opacity="0">
          <text x="0" y="0" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600" fill="var(--on-field)" fillOpacity="0.8">NEXT · JUNE 2027 →</text>
        </g>
        <g data-trail-pins />
        {/* Articulated headphone climber (walks India stops, boards flight at NVIDIA, lands at Stony Brook) */}
        {/* Me: hoodie, round glasses, messy hair. At the last stop the cat joins and the lantern lights the next peak. */}
        <g data-trail-cat className="trail-cat" opacity="0">
          <g stroke="var(--on-field)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path className="cat-tail" d="M-4.5 0 C -9 0.5 -10.5 -3 -8.5 -6" fill="none" />
            <path d="M-5 0 C -6 -6 -3 -10.5 1 -10.5 C 3.4 -10.5 4.4 -8.6 4.4 -6 L 4.4 0 Z" fill="var(--field)" />
            <g className="cat-head" transform="translate(-0.6 1.4)">
              <path d="M0.4 -12.6 L0.9 -17.4 L3.2 -15 L5.6 -17.4 L6.2 -12.4 C 6.4 -9.6 0.6 -9.4 0.4 -12.6 Z" fill="var(--field)" />
              <circle cx="4.6" cy="-12.9" r="0.75" fill="var(--field-em)" stroke="none" />
            </g>
          </g>
        </g>
        <g data-trail-climber className="climber hiker" data-lift="0" data-flies="false" data-walking="false" data-final="false" opacity="0">
          <ellipse className="hiker-shadow" cx="0.5" cy="0.6" rx="7" ry="1.6" />
          <g className="hiker-dust">
            <circle cx="-4" cy="-0.5" r="1.1" /><circle cx="-6.5" cy="-1.2" r="0.8" /><circle cx="3.5" cy="-0.6" r="0.9" />
          </g>
          <g data-aim="9 -11"><path className="headlamp-beam" d="M0 -1.5 L160 -20 L160 20 L0 1.5 Z" fill="url(#beam-grad)" /></g>
          <circle className="lantern-glow" cx="9" cy="-11" r="7" fill="url(#lantern-glow)" />
          <g className="climber-body" strokeLinecap="round" strokeLinejoin="round">
            <g stroke="var(--on-field)" strokeWidth="1.9" fill="none">
              <g className="climber-leg climber-leg-a"><path d="M0 -8 L-2.8 -4 L-3.6 0.6" /></g>
              <g className="climber-leg climber-leg-b"><path d="M0.4 -8 L2.8 -4 L4.2 0.6" /></g>
            </g>
            <rect x="-6.6" y="-17.2" width="4.4" height="7.6" rx="1.6" fill="var(--field-em)" stroke="var(--on-field)" strokeWidth="1.1" />
            <path className="hoodie" d="M-3 -18.8 C 1 -19.8 4 -18.2 3.6 -13 L 3 -7.4 H -3 C -3.6 -11 -3.8 -15.6 -3 -18.8 Z" stroke="var(--on-field)" strokeWidth="1.1" />
            <g className="climber-arm climber-arm-a" fill="none"><path d="M-0.6 -16.4 L-2.6 -12 L-1.6 -9" stroke="var(--on-field)" strokeWidth="3.2" /><path className="sleeve" d="M-0.6 -16.4 L-2.6 -12 L-1.6 -9" strokeWidth="1.5" /></g>
            <g className="climber-arm climber-arm-b" fill="none"><path d="M0.8 -16.4 L4.6 -13.4 L8.4 -13.6" stroke="var(--on-field)" strokeWidth="3.2" /><path className="sleeve" d="M0.8 -16.4 L4.6 -13.4 L7.6 -13.6" strokeWidth="1.5" /></g>
            <path d="M8.6 -13.6 V-12.6" stroke="var(--on-field)" strokeWidth="0.9" />
            <rect x="7.3" y="-12.6" width="3.4" height="4.2" rx="1" fill="var(--field-em)" stroke="var(--on-field)" strokeWidth="0.9" />
            <path className="hood" d="M-2.6 -19.8 C -4 -18.2 -2 -17.2 0.2 -18 " stroke="var(--on-field)" strokeWidth="1.1" fill="none" />
            <g className="hiker-head">
              <circle cx="0.8" cy="-23.4" r="4.1" fill="var(--on-field)" />
              <path d="M-2.6 -21.6 C -1.6 -19.4 2.8 -19 4.6 -21.4 C 4.4 -20 2.6 -18.9 0.8 -19.2 C -1 -19.3 -2.2 -20.2 -2.6 -21.6 Z" className="stubble" />
              <path className="hair" d="M-3.4 -22.4 C -4.8 -26 -2.4 -29.2 1.2 -28.6 C 3.2 -29.6 6 -28.2 5.6 -25.6 C 4.6 -26.6 3 -26.4 2.2 -25.4 C 1.4 -26.4 -0.6 -26 -1.2 -24.8 C -2 -24.4 -2.4 -23.4 -3.4 -22.4 Z" />
              <circle cx="2.2" cy="-23.4" r="1.35" fill="none" stroke="var(--field)" strokeWidth="0.85" />
              <circle cx="5" cy="-23.4" r="1.1" fill="none" stroke="var(--field)" strokeWidth="0.85" />
              <path d="M3.55 -23.5 H3.9 M0.9 -23.5 L-1.4 -23.9" stroke="var(--field)" strokeWidth="0.7" />
            </g>
          </g>
        </g>
        {/* Airplane for the NVIDIA (India) -> Stony Brook (US) leg */}
        <g data-trail-plane className="flight-plane" opacity="0">
          <path d="M-12 0 L-5 -2 L1 -9 L4 -9 L2 -2 L9 -1.5 L13 0 L9 1.5 L2 2 L4 9 L1 9 L-5 2 Z" fill="var(--field)" stroke="var(--field-em)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M-11 -3.5 L-8 -3.5 L-6.5 0 L-8 3.5 L-11 3.5 L-9.5 0 Z" fill="var(--field-em)" />
        </g>
      </svg>

      {/* Full-width stage anchors text cleanly to the left, giving the 3D topography ~65% of the viewport */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 pt-12 pb-6 md:px-10 md:pt-16 lg:px-14">
        <div className="pointer-events-auto max-w-[440px]">
          <div className="flex flex-wrap items-center gap-3">
            <p className="hero-muted text-title font-medium">{HERO.hello}</p>
            <p className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--on-field)_34%,transparent)] bg-[color-mix(in_srgb,var(--on-field)_8%,transparent)] px-3 py-1 text-caption font-medium text-field-em">
              <span className="ping relative inline-block size-2 rounded-full bg-field-em" aria-hidden="true" />
              {SITE.availability}
            </p>
          </div>
          <h1 className="mt-4 font-display text-h1 font-semibold leading-[1.06] tracking-[-0.032em] text-on-field md:text-display">
            {HERO.titleLead} <em className="font-script italic font-normal tracking-[-0.01em] text-field-em">{HERO.titleAccent}</em>
          </h1>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button primary href={href('work/')} data-track="hero-work" className="border-field-btn bg-field-btn text-field-btn-on hover:bg-field-btn hover:brightness-105">See my work</Button>
            {RESUME && <Button href={href(RESUME)} download data-track="hero-resume" className="border-[color-mix(in_srgb,var(--on-field)_42%,transparent)] bg-transparent text-on-field hover:border-field-em hover:text-field-em"><Icon name="download" className="size-[18px]" />Resume</Button>}
            <Button href={`mailto:${SITE.email}`} data-track="hero-email" className="border-[color-mix(in_srgb,var(--on-field)_42%,transparent)] bg-transparent text-on-field hover:border-field-em hover:text-field-em"><Icon name="mail" className="size-[18px]" />Email me</Button>
          </div>
        </div>

        {/* Default visible career list: shown on mobile/tablet and as the desktop fallback until WebGL2 is ready */}
        <div data-terrain-list className="pointer-events-auto mt-10 flex flex-col gap-5">
          {/* Lightweight static SVG elevation contour + career ridge for mobile/tablet (zero WebGL battery cost) */}
          <svg
            viewBox="0 0 360 76"
            className="block h-auto w-full lg:hidden"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mob-ridge-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--field-teal)" />
                <stop offset="52%" stopColor="var(--field-lime)" />
                <stop offset="100%" stopColor="var(--field-em)" />
              </linearGradient>
            </defs>
            <path d="M6 68 Q90 56 172 44 T354 22" stroke="var(--on-field)" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="3 4" />
            <path d="M6 74 Q112 64 198 54 T354 34" stroke="var(--on-field)" strokeOpacity="0.14" strokeWidth="1" />
            <path d="M24 58 C95 54, 130 42, 184 36 C238 30, 278 24, 332 14" stroke="url(#mob-ridge-grad)" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="24" cy="58" r="4" fill="var(--field)" stroke="var(--field-teal)" strokeWidth="2" />
            <circle cx="184" cy="36" r="4" fill="var(--field)" stroke="var(--field-lime)" strokeWidth="2" />
            <circle cx="332" cy="14" r="4.5" fill="var(--field-em)" />
            <text x="24" y="47" fontFamily="var(--font-mono)" fontSize="9" fill="var(--field-teal)">Abzooba</text>
            <text x="184" y="25" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--field-lime)">NVIDIA</text>
            <text x="332" y="31" textAnchor="end" fontFamily="var(--font-mono)" fontSize="9" fill="var(--field-em)">Stony Brook</text>
          </svg>
          <ol className="grid grid-cols-1 gap-3.5 sm:grid-cols-3" aria-label="Career terrain waypoints">
          {WAYPOINTS.map((wp) => (
            <li key={wp.id}>
              <a
                href={href(wp.href)}
                data-wp={wp.id}
                data-u={wp.u}
                data-v={wp.v}
                style={{ '--wc': `var(--${wp.tone})` }}
                className="hero-card block rounded-md border-l-3 border-l-[var(--wc)] px-3.5 py-3 transition-opacity hover:opacity-100"
              >
                <span className="font-mono text-caption font-medium text-[var(--wc)]">{wp.years} · {wp.org}</span>
                <strong className="mt-0.5 block font-sans text-body font-semibold tracking-[-0.015em] text-ink">{wp.title}</strong>
                <span className="mt-0.5 block text-caption text-lead">{wp.sub}</span>
              </a>
            </li>
          ))}
        </ol>
        </div>

        {/* Dedicated desktop bottom dock: displays active milestone's tool-stack icons cleanly with zero overlap */}
        <div className="hero-dock pointer-events-auto mt-8 hidden flex-wrap items-center justify-between gap-4 pt-3 font-mono text-caption lg:flex">
          <div className="flex flex-wrap items-center gap-2.5" aria-label="Active milestone stack">
            <Icon name="terminal" className="size-3.5 shrink-0 text-field-em" />
            <span data-terrain-era className="font-medium text-field-em">{WAYPOINTS[2].years} · {WAYPOINTS[2].org}</span>
            <span className="text-[color-mix(in_srgb,var(--on-field)_38%,transparent)]" aria-hidden="true">/</span>
            {WAYPOINTS.map((wp, idx) => (
              <div
                key={wp.id}
                data-dock-wp={idx}
                style={{ '--wc': `var(--${wp.tone})` }}
                className={idx === 2 ? 'dock-badges flex flex-wrap items-center gap-1.5' : 'dock-badges hidden flex-wrap items-center gap-1.5'}
              >
                {wp.tools.map((tool, i) => (
                  <ToolBadge key={tool.name} name={tool.name} icon={tool.icon} idx={i} />
                ))}
              </div>
            ))}
          </div>
          <button
            type="button"
            data-terrain-replay
            className="terrain-replay-btn hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--on-field)_40%,transparent)] bg-transparent px-3 py-1 font-mono text-caption text-on-field transition-colors hover:border-field-em hover:text-field-em"
          >
            ▶ Replay climb
          </button>
        </div>
      </div>

      {/* Desktop compact floating waypoint labels (revealed only when WebGL2 is ready) */}
      <div data-terrain-pins className="terrain-desktop-only pointer-events-none absolute inset-0 z-30 hidden">
        {WAYPOINTS.map((wp) => (
          <a
            key={wp.id}
            href={href(wp.href)}
            data-wp-pin={wp.id}
            data-u={wp.u}
            data-v={wp.v}
            data-side={wp.side}
            style={{ '--wc': `var(--${wp.tone})` }}
            className="hero-pin pointer-events-auto absolute opacity-0"
          >
            <span className={wp.side === 'left-above' ? 'hero-pin-inner-left' : 'hero-pin-inner-right'}>
              <span className="font-mono text-caption font-medium text-[var(--wc)]">
                {wp.years} · {wp.org} <span className="hero-pin-arrow" aria-hidden="true">↗</span>
              </span>
              <strong className="mt-0.5 block font-sans text-large font-semibold leading-snug tracking-[-0.015em] text-ink">{wp.title}</strong>
              <span className="hero-pin-sub mt-0.5 block text-caption leading-snug text-lead">{wp.sub}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
