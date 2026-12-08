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
  vfio: <><path d="M4 17h12M13 13l4 4-4 4" /><rect x="4" y="4" width="16" height="6" rx="1.5" /></>,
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
      { name: 'CI/CD', icon: 'cicd' },
      { name: 'DVC', icon: 'dvc' },
      { name: 'Containers', icon: 'docker' },
      { name: 'Python', icon: 'python' },
      { name: 'Kubernetes', icon: 'k8s' },
      { name: 'FastAPI', icon: 'bolt' },
      { name: 'ONNX', icon: 'onnx' },
      { name: 'MinIO', icon: 'storage' },
    ],
    href: 'work/#abzooba',
  },
  {
    id: 'w2', tone: 'lime', u: 0.58, v: 0.56, side: 'right-below',
    years: '2025 - 2026', org: 'NVIDIA', title: 'Kubernetes RTX Infrastructure for CI on Windows',
    sub: 'On-demand Windows VMs with VFIO GPU passthrough, pull-based job orchestration and STRIDE security.',
    tools: [
      { name: 'RTX GPUs', icon: 'gpu' },
      { name: 'KubeVirt', icon: 'sys' },
      { name: 'Windows VMs', icon: 'win' },
      { name: 'Virtualization', icon: 'virt' },
      { name: 'Kubernetes', icon: 'k8s' },
      { name: 'VFIO', icon: 'vfio' },
      { name: 'STRIDE', icon: 'shield' },
    ],
    href: 'work/#nvidia',
  },
  {
    id: 'w3', tone: 'accent', u: 0.85, v: 0.44, side: 'left-above',
    years: '2026 - 2027', org: 'Stony Brook', title: 'MS in CS · Studying the Models',
    sub: '3D face reconstruction, vision-language models and a RISC-V CPU.',
    tools: [
      { name: 'PyTorch', icon: 'torch' },
      { name: 'VLMs', icon: 'vlm' },
      { name: 'C++', icon: 'sys' },
      { name: 'SMIRK/GNM', icon: 'mesh' },
      { name: 'RISC-V', icon: 'cpu' },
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
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="terrain-trail-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--pink)" />
            <stop offset="32%" stopColor="var(--teal)" />
            <stop offset="68%" stopColor="var(--lime)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <path data-trail-glow className="terrain-trail-glow" />
        <path data-trail-core className="terrain-trail-core" />
        <path data-trail-comet className="terrain-trail-comet" />
        <path data-trail-flight className="terrain-trail-flight" />
        <path data-trail-future className="terrain-trail-future" />
        <g data-flight-tag opacity="0">
          <rect x="-26" y="-9" width="52" height="16" rx="8" fill="var(--paper)" fillOpacity="0.86" stroke="var(--accent)" strokeWidth="1" strokeOpacity="0.45" />
          <text x="0" y="2" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fontWeight="600" fill="var(--accent)">IN → US</text>
        </g>
        <g data-trail-pins />
        {/* Articulated headphone climber (walks India stops, boards flight at NVIDIA, lands at Stony Brook) */}
        <g data-trail-climber className="climber" data-walking="false" opacity="0">
          <g className="climber-body" stroke="var(--ink)" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <g className="climber-leg climber-leg-a"><path d="M0 -8 L-4.5 1" /></g>
            <g className="climber-leg climber-leg-b"><path d="M0 -8 L4.5 1" /></g>
            <path d="M0 -18 V-8" />
            <g className="climber-arm climber-arm-a"><path d="M0 -15 L-5 -9" /></g>
            <g className="climber-arm climber-arm-b"><path d="M0 -15 L5.5 -9.5" /></g>
            <circle cx="0" cy="-23" r="4.8" fill="var(--paper)" />
            <path d="M-5.4 -23.5 A5.8 5.8 0 0 1 5.4 -23.5" stroke="var(--accent)" strokeWidth="2.1" />
            <circle cx="-5.2" cy="-23" r="1.5" fill="var(--accent)" stroke="none" />
            <circle cx="5.2" cy="-23" r="1.5" fill="var(--accent)" stroke="none" />
          </g>
        </g>
        {/* Airplane for the NVIDIA (India) -> Stony Brook (US) leg */}
        <g data-trail-plane className="flight-plane" opacity="0">
          <path d="M-12 0 L-5 -2 L1 -9 L4 -9 L2 -2 L9 -1.5 L13 0 L9 1.5 L2 2 L4 9 L1 9 L-5 2 Z" fill="var(--paper)" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M-11 -3.5 L-8 -3.5 L-6.5 0 L-8 3.5 L-11 3.5 L-9.5 0 Z" fill="var(--accent)" />
        </g>
      </svg>

      <div className="hero-fade pointer-events-none absolute inset-x-0 bottom-0 h-36" aria-hidden="true" />

      {/* Full-width stage anchors text cleanly to the left, giving the 3D topography ~65% of the viewport */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 pt-12 pb-6 md:px-10 md:pt-16 lg:px-14">
        <div className="pointer-events-auto max-w-[440px]">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-title font-medium text-lead">{HERO.hello}</p>
            <p className="inline-flex items-center gap-2 rounded-full border border-rule-strong bg-sheet/75 px-3 py-1 text-caption font-medium text-run backdrop-blur-md">
              <span className="ping relative inline-block size-2 rounded-full bg-run" aria-hidden="true" />
              {SITE.availability}
            </p>
          </div>
          <h1 className="mt-4 font-display text-h1 font-semibold leading-[1.06] tracking-tight md:text-display">
            I’ve built software and ML systems for eight years. Now I’m <em className="font-medium text-accent not-italic md:italic">studying the models.</em>
          </h1>
          <p className="mt-4 max-w-[40ch] text-large leading-relaxed text-lead">
            Previously Kubernetes RTX infrastructure for CI on Windows at NVIDIA and Xpresso.ai architecture at Abzooba. Now MS CS at Stony Brook.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button primary href={href('work/')} data-track="hero-work">See my work</Button>
            {RESUME && <Button href={href(RESUME)} download data-track="hero-resume"><Icon name="download" className="size-[18px]" />Resume</Button>}
            <Button href={`mailto:${SITE.email}`} data-track="hero-email"><Icon name="mail" className="size-[18px]" />Email me</Button>
          </div>
        </div>

        {/* Mobile/tablet clean borderless list */}
        <ol className="pointer-events-auto mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:hidden" aria-label="Career terrain waypoints">
          {WAYPOINTS.map((wp) => (
            <li key={wp.id}>
              <a
                href={href(wp.href)}
                data-wp={wp.id}
                data-u={wp.u}
                data-v={wp.v}
                style={{ '--wc': `var(--${wp.tone})` }}
                className="block border-l-2 border-[var(--wc)] pl-3.5 transition-opacity hover:opacity-100"
              >
                <span className="font-mono text-caption font-semibold text-[var(--wc)]">{wp.years} · {wp.org}</span>
                <strong className="mt-0.5 block font-display text-body font-semibold text-ink">{wp.title}</strong>
                <span className="mt-0.5 block text-caption text-lead">{wp.sub}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {wp.tools.map((tool, i) => (
                    <ToolBadge key={tool.name} name={tool.name} icon={tool.icon} idx={i} />
                  ))}
                </span>
              </a>
            </li>
          ))}
        </ol>

        {/* Dedicated normal-flow bottom dock: displays active milestone's tool-stack icons cleanly with zero overlap */}
        <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule/50 pt-3 font-mono text-caption text-lead">
          <div className="flex flex-wrap items-center gap-2.5" aria-label="Active milestone stack">
            <Icon name="terminal" className="size-3.5 shrink-0 text-accent" />
            <span data-terrain-era className="font-semibold text-accent">{WAYPOINTS[2].years} · {WAYPOINTS[2].org}</span>
            <span className="text-rule-strong" aria-hidden="true">/</span>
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
            className="hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-rule-strong bg-sheet/80 px-3 py-1 font-mono text-caption text-ink transition-colors hover:border-accent hover:text-accent lg:inline-flex"
          >
            ▶ Replay climb
          </button>
        </div>
      </div>

      {/* Desktop compact floating waypoint labels (collision-free; detailed tool badges live in the bottom dock) */}
      <div className="pointer-events-none absolute inset-0 z-30 hidden lg:block">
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
              <span className="font-mono text-caption font-semibold text-[var(--wc)]">
                {wp.years} · {wp.org} <span className="hero-pin-arrow" aria-hidden="true">↗</span>
              </span>
              <strong className="mt-0.5 block font-display text-large font-semibold leading-snug text-ink">{wp.title}</strong>
              <span className="mt-0.5 block text-caption leading-snug text-lead">{wp.sub}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
