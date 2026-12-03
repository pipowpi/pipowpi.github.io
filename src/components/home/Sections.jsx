import { HIGHLIGHTS, NOW_PROJECTS } from '../../data/home.js';
import { HEAD } from '../../data/projects.js';
import { PYTORCH_CI, XPRESSO } from '../../data/work.js';
import { Diagram } from '../Diagram.jsx';
import { Mark, Sheet, Tag, tone, useHref } from '../ui.jsx';

// Four short stories, two by two, each linking to where the Work page tells it in full. Plain
// hairline cards: where and when in the era's color, then a headline and two sentences.
export function Highlights() {
  const href = useHref();
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4" aria-label="Highlights">
      {HIGHLIGHTS.map((h) => (
        <li key={h.title} style={tone(h.tone)}>
          <a href={href(h.href)} data-track={`highlight-${h.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="group flex h-full flex-col rounded-md border border-rule p-4 transition-colors duration-(--duration-fast) hover:border-accent md:p-5">
            <span className="t-label text-accent">{h.where}</span>
            <span className="mt-1.5 font-display text-h4 font-semibold leading-snug text-ink group-hover:text-accent">{h.title}</span>
            <span className="mt-2 text-body leading-relaxed text-lead">{h.text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// Two short cards. The diagrams and detail stay on the Work page.
const CASES = [
  {
    to: 'work/#pytorch-ci', icon: 'gpu', tone: 'lime', diagram: 'jobquery', aspect: 'aspect-[470/240]', title: PYTORCH_CI.title, org: PYTORCH_CI.org, dates: '2025 - 2026',
    text: 'PyTorch had no CI that tested its Windows builds on RTX GPUs. I designed and built RTX CI, which runs each job in a fresh Windows VM with a passthrough RTX GPU on bare-metal Kubernetes. Runners pull their jobs from a job query service that I built as an alternative to GitHub’s Actions Runner Controller.',
    tags: ['KubeVirt', 'VFIO', 'GitHub Actions', 'STRIDE'],
  },
  {
    to: 'work/#xpresso', icon: 'layers', tone: 'coral', diagram: 'dataops', aspect: 'aspect-[440/200]', title: XPRESSO.title, org: XPRESSO.org, dates: XPRESSO.dates,
    text: 'An end-to-end MLOps platform for data, training, serving and deployment. Over four years I grew from software engineer to its core architect and technical lead, and I designed and built its DataOps layer for versioning datasets and models.',
    tags: ['Pachyderm', 'MinIO', 'Kubernetes', 'FastAPI'],
  },
];
export function SelectedWork() {
  const href = useHref();
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {CASES.map((c) => (
        <Sheet key={c.to} as="a" interactive href={href(c.to)} data-track={`selected-${c.to.split('#')[1] || c.to}`} style={tone(c.tone)} className="tint-soft group flex flex-col overflow-hidden border-t-[3px] border-t-accent p-5 md:p-6">
          <div className="-mx-5 -mt-5 mb-5 flex h-[200px] items-center justify-center border-b border-rule well px-5 py-4 md:-mx-6 md:-mt-6 md:h-[220px] md:px-6">
            <Diagram name={c.diagram} tone={c.tone} className={`h-full max-w-full ${c.aspect}`} />
          </div>
          <Mark name={c.icon} size="sm" />
          <h3 className="mt-4 font-display text-h4 font-semibold leading-tight">{c.title}</h3>
          <p className="t-meta mt-1.5 text-lead"><span className="font-medium text-ink">{c.org}</span>, {c.dates}</p>
          <p className="mt-3 text-body leading-relaxed text-lead">{c.text}</p>
          <p className="mt-auto flex flex-wrap gap-2 pt-4">{c.tags.map((t) => <Tag key={t}>{t}</Tag>)}</p>
          <p className="pt-5 font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] underline-offset-4 group-hover:decoration-accent">Read the case study</p>
        </Sheet>
      ))}
    </div>
  );
}

// This semester at Stony Brook: three course projects, each with its diagram, linking to the
// Projects page. The head reconstruction shows its milestone progress.
export function NowProjects() {
  const href = useHref();
  const m = HEAD.milestones;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {NOW_PROJECTS.map((p) => (
        <a key={p.id} href={href(`projects/#${p.id}`)} data-track={`now-${p.id}`} style={tone(p.tone)}
          className="group flex flex-col overflow-hidden rounded-md border border-rule bg-sheet p-5 transition-colors duration-(--duration-fast) hover:border-accent">
          <div className="-mx-5 -mt-5 mb-5 flex h-[150px] items-center justify-center border-b border-rule well px-5 py-3">
            <Diagram name={p.diagram} tone={p.tone} className={`h-full max-w-full ${p.aspect}`} />
          </div>
          <span className="t-label text-accent">{p.context}</span>
          <h3 className="mt-1.5 font-display text-title font-semibold leading-snug text-ink group-hover:text-accent">{p.title}</h3>
          <p className="mt-2 text-small leading-relaxed text-lead">{p.text}</p>
          {p.progress && (
            <p className="mt-auto flex items-center gap-3 pt-4">
              <span className="h-2 w-24 overflow-hidden rounded-sm bg-rule" aria-hidden="true"><span className="block h-full bg-accent" style={{ width: `${(m.done / m.total) * 100}%` }} /></span>
              <span className="t-meta whitespace-nowrap text-ink">{m.done} of {m.total} milestones done</span>
            </p>
          )}
        </a>
      ))}
    </div>
  );
}
