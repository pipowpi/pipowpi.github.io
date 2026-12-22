import { PYTORCH_CI, XPRESSO } from '../data/work.js';
import { Layout } from '../components/Layout.jsx';
import { DiagramSteps, StaticDiagram } from '../components/Diagram.jsx';
import { Icon, Tag, Wrap, enDash, tone, useHref } from '../components/ui.jsx';

// Concise, resume-level engineering overviews for industry work.
// Color-matched full-bleed masthead bands carry each role's hue straight from Home's 3D terrain.
const CASES = {
  'rtx-ci': {
    index: '01.1',
    hue: 'lime',
    data: PYTORCH_CI,
    summary: 'PyTorch had no CI that tested its Windows builds on GPUs. I designed and built one: Windows VMs with dedicated GPUs, created on demand on Kubernetes and fed by a pull-based job service. I also built PyTorch CI support for NVIDIA DGX Spark.',
    outcomes: [
      { value: '0 → 1', label: 'GPU CI for PyTorch on Windows', ctx: 'Designed and built from scratch' },
      { value: 'Pull-based', label: 'Job delivery', ctx: 'Chosen over GitHub’s Actions Runner Controller' },
      { value: 'DGX Spark', label: 'PyTorch CI support', ctx: 'On NVIDIA’s desktop AI system' },
    ],
    diagrams: [
      {
        id: 'dispatch',
        label: 'Pull Dispatch',
        diagram: 'jobquery',
        aspect: 'aspect-[470/240]',
        caption: 'GitHub workflow runs enter a pull-based job service, and runners poll outbound to launch a fresh Windows VM with a dedicated GPU.',
      },
      {
        id: 'isolation',
        label: 'GPU VM Isolation',
        diagram: 'gpuvm',
        aspect: 'aspect-[460/240]',
        caption: 'Each job runs inside an ephemeral Windows VM on Kubernetes with a dedicated physical GPU isolated from the Linux host.',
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
    diagrams: [
      {
        id: 'dataops',
        label: 'DataOps & Lineage',
        diagram: 'dataops',
        aspect: 'aspect-[460/220]',
        caption: 'SQL, NoSQL, and cloud connectors stream chunked uploads over WebSockets into content-addressed Pachyderm commits on MinIO.',
      },
      {
        id: 'serving',
        label: 'FastAPI + ONNX',
        diagram: 'fastapionnx',
        aspect: 'aspect-[460/236]',
        caption: 'Replacing synchronous Flask workers and mixed runtimes with async FastAPI and ONNX Runtime doubled throughput and cut compute by 75%.',
      },
      {
        id: 'devops',
        label: 'K8s & CI/CD',
        diagram: 'mlops',
        aspect: 'aspect-[460/236]',
        caption: 'Multi-stage Docker caching sped up builds 6x and dynamic Kubernetes ingress cut load-balancer overhead by 75%.',
      },
    ],
    next: { slug: 'rtx-ci', org: PYTORCH_CI.org, title: PYTORCH_CI.title },
  },
};

function ArchitectureWorkbench({ entry }) {
  if (!entry.diagrams?.length) return null;
  return (
    <section
      aria-labelledby="arch-title"
      data-arch-deck
      style={tone(entry.hue)}
      className="border-b border-rule bg-well py-10 md:py-12"
    >
      <Wrap className="max-w-[920px]">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="arch-title" className="font-display text-h3 font-normal text-ink">System architecture</h2>
            <p className="mt-1 text-caption text-lead">Switch views and step through each stage of the pipeline.</p>
          </div>
          {entry.diagrams.length > 1 && (
            <div className="inline-flex flex-wrap gap-1.5 rounded-lg border border-rule bg-sheet p-1" role="tablist" aria-label="Architecture views">
              {entry.diagrams.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  id={`arch-tab-${d.id}`}
                  aria-selected={i === 0 ? 'true' : 'false'}
                  aria-controls={`arch-panel-${d.id}`}
                  data-arch-tab={d.id}
                  className="arch-tab"
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {entry.diagrams.map((d, i) => (
          <div
            key={d.id}
            role="tabpanel"
            id={`arch-panel-${d.id}`}
            aria-labelledby={`arch-tab-${d.id}`}
            data-arch-panel={d.id}
            hidden={i !== 0}
          >
            <figure className="well blueprint-well overflow-hidden px-4 py-4 md:px-6 md:py-5">
              <div className="blueprint-bar" aria-hidden="true">
                <span>{`${entry.data.org.toUpperCase()} · ${d.label.toUpperCase()}`}</span>
                <span className="text-accent">CLICK STEPS TO INSPECT</span>
              </div>
              <div className="-mx-4 overflow-x-auto px-4 py-2 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label={`${d.label} diagram`}>
                <StaticDiagram
                  name={d.diagram}
                  tone={entry.hue}
                  interactive
                  className={`mx-auto ${d.aspect} w-full min-w-[420px] max-w-[540px]`}
                />
              </div>
              <div className="mt-3 border-t border-rule/70 pt-3.5">
                <DiagramSteps name={d.diagram} tone={entry.hue} className="justify-center" />
                <figcaption className="mt-3 text-center text-caption leading-relaxed text-lead">
                  <span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the full diagram →</span>
                  {d.caption}
                </figcaption>
              </div>
            </figure>
          </div>
        ))}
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

            <p className="mt-5 font-mono text-caption text-lead">
              <span className="scene-kicker font-medium">{entry.index} / {c.org.toUpperCase()}</span> · {enDash(c.dates)} · {c.role}
            </p>
            <h1 className="mt-2.5 font-display text-h2 font-normal leading-[1.1] tracking-tight text-ink md:text-h1">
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

        <ArchitectureWorkbench entry={entry} />

        {/* Key Contributions on calm --paper */}
        <Wrap className="max-w-[920px]">
          <section aria-labelledby="details-title" className="py-10 md:py-14">
            <div className="mb-8">
              <h2 id="details-title" className="font-display text-h3 font-normal text-ink">Key contributions</h2>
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
                <span className="mt-0.5 block font-display text-title font-normal text-ink group-hover:text-accent">{entry.next.title}</span>
              </span>
              <Icon name="arrow" className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
            </a>
          </nav>
        </Wrap>
      </article>
    </Layout>
  );
}
