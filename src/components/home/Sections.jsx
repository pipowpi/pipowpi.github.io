import { HIGHLIGHTS, NOW_PROJECTS } from '../../data/home.js';
import { HEAD } from '../../data/projects.js';
import { PYTORCH_CI, XPRESSO } from '../../data/work.js';
import { Diagram, DiagramSteps } from '../Diagram.jsx';
import { Icon, Mark, cn, tone, useHref } from '../ui.jsx';

// Four short stories, two by two, each linking to where the Work page tells it in full.
// Borderless editorial rows separated by hairline rules so framed visuals stay the focal points.
export function Highlights() {
  const href = useHref();
  return (
    <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2" aria-label="Highlights">
      {HIGHLIGHTS.map((h) => (
        <li key={h.title} style={tone(h.tone)} className="border-t border-rule">
          <a href={href(h.href)} data-track={`highlight-${h.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="group flex h-full flex-col py-4 transition-colors duration-(--duration-fast) md:py-5">
            <span className="t-label inline-flex items-center gap-2 text-accent">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
              {h.where}
            </span>
            <span className="mt-1.5 font-display text-h4 font-semibold leading-snug text-ink group-hover:text-accent">{h.title}</span>
            <span className="mt-1.5 text-body leading-relaxed text-lead">{h.text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// Two full-width asymmetric glassmorphic showcases floating over the WebGL shader:
// large interactive visual stages paired with concise narrative and key metrics/specs.
const CASES = [
  {
    to: 'work/#pytorch-ci', icon: 'gpu', tone: 'lime', diagram: 'jobquery', aspect: 'aspect-[470/240]',
    tag: 'rtx-ci · k8s windows',
    title: PYTORCH_CI.title, org: PYTORCH_CI.org, dates: '2025 - 2026',
    text: 'Kubernetes RTX infrastructure for CI on Windows: on-demand VMs with VFIO GPU passthrough, pull-based job orchestration, Windows on ARM and STRIDE security.',
    facts: [
      ['VFIO', 'Direct RTX GPU passthrough'],
      ['Pull-only', 'Zero inbound cluster access'],
      ['1 VM / job', 'Destroyed after every run'],
    ],
  },
  {
    to: 'work/#xpresso', icon: 'layers', tone: 'teal', diagram: 'dataops', aspect: 'aspect-[440/200]',
    tag: 'xpresso.ai · dataops',
    title: XPRESSO.title, org: XPRESSO.org, dates: XPRESSO.dates,
    text: 'End-to-end MLOps platform for data, training, serving and deployment, where I grew into core architect and built the DataOps versioning layer.',
    facts: [
      ['75%', 'Less inference compute'],
      ['6x', 'Faster container builds'],
      ['3x', 'Data sources supported'],
    ],
  },
];
export function SelectedWork() {
  const href = useHref();
  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {CASES.map((c, idx) => (
        <article key={c.to} style={tone(c.tone)}
          className="glass-card grid grid-cols-1 gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1.28fr)_minmax(0,0.92fr)] lg:items-center lg:gap-9">
          <figure className={cn('well overflow-hidden border border-rule border-l-2 border-l-[color-mix(in_srgb,var(--accent)_60%,var(--rule-strong))] px-4 py-3 md:px-5 md:py-4', idx % 2 === 1 && 'lg:order-2')}>
            <div className="flex items-center justify-between border-b border-rule/70 pb-2.5">
              <span className="inline-flex items-center gap-2 font-mono text-caption font-semibold text-accent">
                <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
                {c.tag}
              </span>
              <span className="font-mono text-caption text-lead">{c.dates}</span>
            </div>
            <div className="flex min-h-[240px] items-center justify-center py-5 md:min-h-[290px] md:py-6">
              <Diagram name={c.diagram} tone={c.tone} className={`w-full max-w-[560px] ${c.aspect}`} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 pt-3">
              <DiagramSteps name={c.diagram} tone={c.tone} />
              <span className="hidden font-mono text-caption text-lead sm:inline">interactive flow</span>
            </div>
          </figure>
          <div className={cn('flex flex-col', idx % 2 === 1 && 'lg:order-1')}>
            <div className="flex flex-wrap items-center gap-3">
              <Mark name={c.icon} size="sm" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--accent)_45%,var(--rule))] px-2.5 py-0.5 font-mono text-caption font-semibold text-accent">
                case 0{idx + 1} · {c.org}
              </span>
            </div>
            <h3 className="mt-3 font-display text-h3 font-semibold leading-tight text-ink md:text-h2">{c.title}</h3>
            <p className="mt-3 text-body leading-relaxed text-lead">{c.text}</p>
            <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-rule py-4">
              {c.facts.map(([val, label]) => (
                <div key={label} className="border-l border-rule pl-3 first:border-l-0 first:pl-0">
                  <dd className="t-metric text-accent">{val}</dd>
                  <dt className="mt-1 text-caption leading-snug text-lead">{label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-5">
              <a href={href(c.to)} data-track={`selected-${c.to.split('#')[1] || c.to}`}
                className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] underline-offset-4 hover:decoration-accent">
                Read the case study<Icon name="arrow" className="size-4" />
              </a>
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

// This semester at Stony Brook: three course projects in glassmorphic studio cards, all visible
// at once with interactive step controls.
export function NowProjects() {
  const href = useHref();
  const m = HEAD.milestones;
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {NOW_PROJECTS.map((p) => (
        <article key={p.id} style={tone(p.tone)} className="flex flex-col border-t-2 border-t-[color-mix(in_srgb,var(--accent)_70%,transparent)] pt-4">
          <figure className="well py-1 pl-3.5">
            <div className="flex h-[185px] items-center justify-center py-3 pr-2">
              <Diagram name={p.diagram} tone={p.tone} className={`h-full max-w-full ${p.aspect}`} />
            </div>
            <div className="border-t border-rule/70 pt-2.5">
              {p.diagram !== 'mesh' ? (
                <DiagramSteps name={p.diagram} tone={p.tone} />
              ) : (
                <div className="flex min-h-7 items-center justify-between gap-2">
                  <span className="h-2 w-24 overflow-hidden rounded-sm bg-rule" aria-hidden="true"><span className="block h-full bg-accent" style={{ width: `${(m.done / m.total) * 100}%` }} /></span>
                  <span className="t-meta whitespace-nowrap text-lead">{m.done} of {m.total} milestones</span>
                </div>
              )}
            </div>
          </figure>
          <span className="t-label mt-4 text-accent">{p.context}</span>
          <h3 className="mt-1 font-display text-title font-semibold leading-snug text-ink">
            <a href={href(`projects/#${p.id}`)} data-track={`now-${p.id}`} className="block hover:text-accent">{p.title}</a>
          </h3>
          <p className="mt-1.5 text-small leading-relaxed text-lead">{p.text}</p>
        </article>
      ))}
    </div>
  );
}
