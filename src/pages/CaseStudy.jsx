import { PYTORCH_CI, XPRESSO } from '../data/work.js';
import { Layout } from '../components/Layout.jsx';
import { Icon, Tag, Wrap, enDash, tone, useHref } from '../components/ui.jsx';

// Concise, NDA-safe engineering overviews for industry work.
// Instead of exposing internal topologies, each page pairs a 4-pillar black-box flow
// (Gap, Constraints, Ownership, Outcome) with an interactive Before/After outcome shift.
const CASES = {
  'rtx-ci': {
    index: '01.1',
    hue: 'lime',
    data: PYTORCH_CI,
    summary: 'PyTorch had no CI that tested its Windows builds on GPUs. I designed and built one for Windows machines with dedicated GPUs on Kubernetes, fed by a pull-based job service, and extended it to deliver Day 0 PyTorch CI support for NVIDIA DGX Spark Windows machines.',
    outcomes: [
      { value: '0 → 1', label: 'GPU CI for PyTorch on Windows', ctx: 'Designed and built from scratch' },
      { value: 'Pull-based', label: 'Job delivery', ctx: 'Chosen over GitHub’s Actions Runner Controller' },
      { value: 'Day 0', label: 'DGX Spark Windows CI', ctx: 'Extended PyTorch CI support at launch' },
    ],
    pillars: [
      {
        step: '01',
        kicker: 'Gap',
        title: 'No Windows GPU CI',
        text: 'PyTorch lacked automated CI coverage to validate Windows builds on real GPU hardware.',
      },
      {
        step: '02',
        kicker: 'Constraints',
        title: 'Isolation & reliability',
        text: 'Clean runner state per job, real GPU access without emulation, and strict cluster boundaries.',
      },
      {
        step: '03',
        kicker: 'Ownership',
        title: 'End-to-end delivery',
        text: 'Designed the Windows VM runner lifecycle, pull-based job delivery, and security review.',
      },
      {
        step: '04',
        kicker: 'Outcome',
        title: 'Day 0 platform coverage',
        text: 'Shipped 0 → 1 Windows GPU CI for PyTorch and extended it for Day 0 DGX Spark Windows support.',
      },
    ],
    shiftNote: 'Internal cluster design stays private. Toggle Before / After to inspect the capability shift.',
    shifts: [
      {
        label: 'Windows GPU CI',
        before: { scale: 0.06, text: 'No automated coverage' },
        after: { scale: 1, text: 'Automated 0 → 1 CI' },
      },
      {
        label: 'Runner lifecycle',
        before: { scale: 0.24, text: 'Shared, long-lived hosts' },
        after: { scale: 1, text: 'Fresh VM per job' },
      },
      {
        label: 'Job delivery',
        before: { scale: 0.30, text: 'Inbound runner controller' },
        after: { scale: 1, text: 'Pull-based job service' },
      },
      {
        label: 'DGX Spark (Windows)',
        before: { scale: 0.06, text: 'No launch CI lane' },
        after: { scale: 1, text: 'Day 0 PyTorch CI support' },
      },
    ],
    next: { slug: 'xpresso', org: XPRESSO.org, title: XPRESSO.title },
  },
  xpresso: {
    index: '01.2',
    hue: 'teal',
    data: XPRESSO,
    summary: 'Grew from software engineer to core architect and technical lead on Xpresso.ai, an end-to-end MLOps platform covering data versioning, experiment tracking, model serving and multi-tenant Kubernetes deployment.',
    outcomes: XPRESSO.stats,
    pillars: [
      {
        step: '01',
        kicker: 'Gap',
        title: 'Fragmented ML workflow',
        text: 'Slow container builds, framework-specific serving silos, and file-transfer timeouts slowed teams down.',
      },
      {
        step: '02',
        kicker: 'Constraints',
        title: 'Scale & multi-tenancy',
        text: 'Enterprise workloads across time zones needing strict isolation, lineage, and lower compute cost.',
      },
      {
        step: '03',
        kicker: 'Ownership',
        title: 'Core architect & lead',
        text: 'Owned three core microservices, the DataOps layer, CI/CD expansion, and mentored four engineers.',
      },
      {
        step: '04',
        kicker: 'Outcome',
        title: 'Faster & leaner platform',
        text: 'Cut inference compute and LB overhead by 75%, sped up builds 6x, and doubled API throughput.',
      },
    ],
    shiftNote: 'Proprietary platform internals stay private. Toggle Before / After to inspect verified outcome shifts.',
    shifts: [
      {
        label: 'Container builds',
        before: { scale: 0.17, text: '1x baseline' },
        after: { scale: 1, text: '6x faster builds' },
      },
      {
        label: 'API throughput',
        before: { scale: 0.50, text: '1x baseline (Flask)' },
        after: { scale: 1, text: '2x throughput (FastAPI)' },
      },
      {
        label: 'Inference compute',
        before: { scale: 1, text: '4x baseline load' },
        after: { scale: 0.25, text: '75% less compute' },
      },
      {
        label: 'Load balancer overhead',
        before: { scale: 1, text: 'Baseline overhead' },
        after: { scale: 0.25, text: '75% lower overhead' },
      },
      {
        label: 'Serving standardization',
        before: { scale: 0.30, text: 'Mixed runtimes' },
        after: { scale: 0.95, text: '95% on ONNX Runtime' },
      },
    ],
    next: { slug: 'rtx-ci', org: PYTORCH_CI.org, title: PYTORCH_CI.title },
  },
};

function ImpactOverview({ entry }) {
  return (
    <section
      aria-labelledby="overview-title"
      data-shift-deck
      data-shift-state="after"
      style={tone(entry.hue)}
      className="border-b border-rule bg-well py-10 md:py-12"
    >
      <Wrap className="max-w-[920px]">
        {/* Option 2: 4-Pillar Black-Box Flow */}
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="overview-title" className="font-display text-h3 font-semibold tracking-[-0.022em] text-ink">Project shape</h2>
          <span className="font-mono text-caption text-lead">NDA-safe overview · internals omitted</span>
        </div>

        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Project overview flow">
          {entry.pillars.map((p, i) => (
            <li
              key={p.kicker}
              className="relative flex flex-col justify-between rounded-lg border border-rule border-l-2 border-l-accent bg-sheet p-4"
            >
              <div>
                <p className="flex items-center justify-between gap-2 font-mono text-caption">
                  <span className="text-accent">{p.step} / {p.kicker.toUpperCase()}</span>
                  {i < entry.pillars.length - 1 && (
                    <span aria-hidden="true" className="hidden text-lead lg:inline">→</span>
                  )}
                </p>
                <h3 className="mt-2 font-sans text-title font-semibold leading-snug tracking-[-0.015em] text-ink">{p.title}</h3>
                <p className="mt-1.5 text-small leading-relaxed text-lead">{p.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Option 1: Interactive Before / After Shift Panel */}
        <div className="mt-6 rounded-xl border border-rule bg-sheet p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
            <div>
              <h3 className="font-sans text-title font-semibold tracking-[-0.015em] text-ink">Before &amp; after shift</h3>
              <p className="mt-0.5 text-caption text-lead">{entry.shiftNote}</p>
            </div>
            <div className="inline-flex rounded-lg border border-rule bg-well p-1" role="group" aria-label="Compare before and after state">
              <button
                type="button"
                data-shift-btn="before"
                aria-pressed="false"
                className="shift-btn"
              >
                Before
              </button>
              <button
                type="button"
                data-shift-btn="after"
                aria-pressed="true"
                className="shift-btn"
              >
                After
              </button>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-rule/70">
            {entry.shifts.map((row) => (
              <li key={row.label} className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-[190px_minmax(0,1fr)_200px] sm:items-center sm:gap-4">
                <span className="text-small font-medium text-ink">{row.label}</span>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-well" aria-hidden="true">
                  <div
                    className="shift-bar-fill shift-bar-before"
                    style={{ transform: `scaleX(${row.before.scale})` }}
                  />
                  <div
                    className="shift-bar-fill shift-bar-after"
                    style={{ transform: `scaleX(${row.after.scale})` }}
                  />
                </div>
                <div className="font-mono text-caption sm:text-right">
                  <span className="shift-txt-before text-lead">{row.before.text}</span>
                  <span className="shift-txt-after font-medium text-accent">{row.after.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </section>
  );
}

export default function CaseStudy({ slug }) {
  const href = useHref();
  const entry = CASES[slug] || CASES['rtx-ci'];
  const c = entry.data;

  return (
    <Layout active="work">
      <div className="read-progress" aria-hidden="true" />
      <article>
        {/* Full-bleed color-matched masthead band */}
        <header data-hue={entry.hue} className="scene border-b border-rule pt-8 pb-10 md:pt-10 md:pb-14">
          <Wrap className="max-w-[920px]">
            <nav aria-label="Breadcrumb">
              <a href={href('work/')} className="t-label inline-flex min-h-10 items-center gap-1.5 text-lead transition-colors hover:text-accent">
                <span aria-hidden="true">←</span> Back to Work
              </a>
            </nav>

            <p className="t-kicker mt-5 text-lead">
              <span className="scene-kicker">{entry.index} / {c.org}</span> · {enDash(c.dates)} · {c.role}
            </p>
            <h1 className="mt-2.5 font-display text-h2 font-semibold leading-[1.08] tracking-[-0.028em] text-ink md:text-h1">
              {c.title}
            </h1>
            <p className="mt-4 max-w-[66ch] text-large leading-relaxed text-lead">{entry.summary}</p>

            <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-rule pt-6 sm:grid-cols-3 sm:gap-8">
              {entry.outcomes.map((s) => (
                <div key={s.label} className="border-l border-rule pl-4 first:border-l-0 first:pl-0">
                  <dd className="t-metric text-ink">
                    {s.value}
                    {s.suffix && <span className="ml-0.5 text-small text-lead">{s.suffix}</span>}
                  </dd>
                  <dt className="mt-1.5 text-caption font-medium leading-snug text-ink">{s.label}</dt>
                  {s.ctx && <dd className="mt-0.5 text-caption leading-snug text-lead">{s.ctx}</dd>}
                </div>
              ))}
            </dl>
          </Wrap>
        </header>

        <ImpactOverview entry={entry} />

        {/* Key Contributions on calm --paper */}
        <Wrap className="max-w-[920px]">
          <section aria-labelledby="details-title" className="py-10 md:py-14">
            <div className="mb-8">
              <h2 id="details-title" className="font-display text-h3 font-semibold tracking-[-0.022em] text-ink">Key contributions</h2>
              <p className="mt-1.5 text-small text-lead">Core systems responsibilities and public open-source technologies shipped in production.</p>
            </div>
            <ul className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
              {c.highlights.map((h) => (
                <li key={h.title} className="border-t border-rule/70 pt-5">
                  <p className="text-body font-semibold text-ink">{h.title}</p>
                  <p className="mt-2 text-small leading-relaxed text-lead">{h.text}</p>
                </li>
              ))}
            </ul>
            {Array.isArray(c.also) && c.also.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-rule pt-7">
                <span className="t-label mr-1 text-lead">Scope &amp; stack:</span>
                <ul className="flex flex-wrap gap-2">
                  {c.also.map((a) => <li key={a}><Tag>{a}</Tag></li>)}
                </ul>
              </div>
            )}
          </section>

          {/* Next Overview Footer */}
          <nav aria-label="More work" className="flex flex-wrap items-center justify-between gap-4 border-t border-rule py-10 md:py-12">
            <a href={href('work/')} className="t-label inline-flex min-h-10 items-center gap-1.5 text-lead transition-colors hover:text-accent">
              <span aria-hidden="true">←</span> All work &amp; career
            </a>
            <a href={href(`work/${entry.next.slug}/`)} className="group inline-flex min-h-11 items-center gap-3 text-right">
              <span>
                <span className="block font-mono text-caption text-lead">Next overview · {entry.next.org}</span>
                <span className="mt-0.5 block font-sans text-title font-semibold tracking-[-0.015em] text-ink group-hover:text-accent">{entry.next.title}</span>
              </span>
              <Icon name="arrow" className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
            </a>
          </nav>
        </Wrap>
      </article>
    </Layout>
  );
}
