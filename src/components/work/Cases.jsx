import { PYTORCH_CI, XPRESSO } from '../../data/work.js';
import { isLive } from '../../data/posts.js';
import { Flow } from '../Flow.jsx';
import { Diagram, DiagramSteps } from '../Diagram.jsx';
import { Collapsible, Glance, Mark, Tag, TextLink, enDash, tone, useHref } from '../ui.jsx';

// The two flagship case studies on /work/, matching the schematic stage framing on Home.
function CaseHead({ icon, badge, c }) {
  return (
    <div className="flex items-start gap-4">
      <Mark name={icon} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--accent)_45%,var(--rule))] px-2.5 py-0.5 font-mono text-caption font-semibold text-accent">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
            {badge}
          </span>
          <span className="font-mono text-caption text-lead">{enDash(c.dates)}</span>
        </div>
        <h3 className="mt-2 font-display text-h3 font-semibold leading-tight md:text-h2">{c.title}</h3>
        <p className="t-meta mt-1.5 text-lead"><span className="font-semibold text-ink">{c.org}</span> · {c.role}</p>
      </div>
    </div>
  );
}

export function PytorchCase() {
  const href = useHref();
  const c = PYTORCH_CI;
  return (
    <article id={c.id} style={tone('lime')} className="glass-card flex flex-col gap-7 py-6 pr-2 md:py-7 md:pr-4">
      {/* Band 1: 2-Column Hero (Narrative + 2x2 Specs + Key Callout | Interactive Schematic Diagram) */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-8">
        <div className="flex flex-col">
          <CaseHead icon="gpu" badge="case 01 · rtx-ci" c={c} />
          <Glance className="mt-5 lg:grid-cols-2" items={c.glance} />
          <div className="mt-5 flex items-start gap-3.5 border-l-2 border-accent bg-[linear-gradient(90deg,var(--wash)_0%,transparent_100%)] py-3 pl-4 pr-2">
            <Mark name="server" size="sm" />
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{c.keyPiece.title}</p>
              <ul className="mt-1.5 flex flex-col gap-1.5 text-small leading-snug text-lead">
                {c.keyPiece.points.map((pt) => (
                  <li key={pt} className="relative pl-3.5">
                    <span aria-hidden="true" className="absolute top-[7px] left-0 inline-block size-1.5 rounded-full bg-accent" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <figure className="well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="flex items-center justify-between border-b border-rule/70 pb-2.5 font-mono text-caption">
            <span className="inline-flex items-center gap-2 font-semibold text-accent">
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
              rtx-ci · k8s windows · pull architecture
            </span>
            <span className="hidden text-lead sm:inline">interactive flow</span>
          </div>
          {/* Below 520px the labels would be too small to read, so the diagram keeps its size and scrolls sideways. */}
          <div className="-mx-4 overflow-x-auto px-4 py-5 md:mx-0 md:px-0 md:py-6" tabIndex={0} role="region" aria-label="Job flow diagram (scrolls sideways on small screens)">
            <Diagram name="jobquery" tone="lime" className="mx-auto aspect-[470/240] w-full min-w-[460px] max-w-[600px]" />
          </div>
          <div className="border-t border-rule/70 pt-3">
            <DiagramSteps name="jobquery" tone="lime" className="justify-center" />
            <figcaption className="mt-2.5 text-caption text-lead"><span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the whole flow →</span>An RTX test run: GitHub asks for it, the pre-run gateway screens it, a runner inside the cluster pulls it over an outbound connection, and a fresh Windows VM with a VFIO RTX GPU runs it.</figcaption>
          </div>
        </figure>
      </div>

      {/* Band 2 & 3: Numbered Build Phases + Supporting Highlights */}
      <Collapsible label="how it came together" className="border-t border-rule pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="font-display text-title font-semibold text-ink">How it came together</h4>
          <span className="font-mono text-caption text-lead">03 phases</span>
        </div>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {c.phases.map(([t, s], i) => (
            <li key={t} className="rounded-md border border-rule bg-sheet/75 p-4">
              <div className="flex items-center justify-between font-mono text-caption">
                <span className="font-semibold text-accent">0{i + 1}</span>
                <span className="inline-block size-1.5 rounded-full bg-accent" aria-hidden="true" />
              </div>
              <p className="mt-2 text-body font-semibold text-ink">{t}</p>
              <p className="mt-1 text-small leading-snug text-lead">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-start justify-between gap-6 border-t border-rule pt-5">
          <div className="flex max-w-[68ch] items-start gap-3.5">
            <Mark name="gauge" size="sm" />
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{c.also.title}</p>
              <p className="mt-0.5 text-small text-lead">{c.also.text}</p>
            </div>
          </div>
          {c.reading.some(([, to]) => isLive(to)) && (
            <div>
              <p className="t-label text-lead">Related writing</p>
              <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
                {c.reading.filter(([, to]) => isLive(to)).map(([label, to]) => <li key={to}><TextLink href={href(to)}>{label}</TextLink></li>)}
              </ul>
            </div>
          )}
        </div>
      </Collapsible>
    </article>
  );
}

export function XpressoCase() {
  const c = XPRESSO;
  return (
    <article style={tone('teal')} id={c.id} className="glass-card flex flex-col gap-7 py-6 pr-2 md:py-7 md:pr-4">
      {/* Band 1: 2-Column Hero (Narrative + 2x2 Specs + Headline Metrics | Interactive DataOps Diagram) */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-8">
        <div className="flex flex-col">
          <CaseHead icon="layers" badge="case 02 · xpresso.ai" c={c} />
          <Glance className="mt-5 lg:grid-cols-2" items={c.glance} />
          <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-5 border-y border-rule py-4 sm:grid-cols-3">
            {c.stats.map((s) => (
              <div key={s.label} className="border-l border-rule pl-3.5">
                <dd className="t-metric text-accent">{s.value}<span className="ml-0.5 text-small text-lead">{s.suffix}</span></dd>
                <dt className="mt-1 text-caption font-medium leading-snug text-ink">{s.label}</dt>
                <dd className="mt-0.5 text-caption leading-snug text-lead">{s.ctx}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="flex items-center justify-between border-b border-rule/70 pb-2.5 font-mono text-caption">
            <span className="inline-flex items-center gap-2 font-semibold text-accent">
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
              xpresso.ai · dataops · pachyderm + minio
            </span>
            <span className="hidden text-lead sm:inline">interactive flow</span>
          </div>
          <div className="-mx-4 overflow-x-auto px-4 py-5 md:mx-0 md:px-0 md:py-6" tabIndex={0} role="region" aria-label="Xpresso DataOps diagram (scrolls sideways on small screens)">
            <Diagram name="dataops" tone="teal" className="mx-auto aspect-[440/200] w-full min-w-[440px] max-w-[580px]" />
          </div>
          <div className="border-t border-rule/70 pt-3">
            <DiagramSteps name="dataops" tone="teal" className="justify-center" />
            <figcaption className="mt-2.5 text-caption text-lead">DataOps layer: extensible SQL, NoSQL and cloud connectors stream into SHA-hashed Pachyderm and MinIO branches, feeding Airflow training pipelines and ONNX + FastAPI serving.</figcaption>
          </div>
        </figure>
      </div>

      {/* Band 2: Full-Width Platform Lifecycle Flow */}
      <div className="border-t border-rule pt-6">
        <Flow nodes={c.flow} label="Xpresso.ai platform lifecycle" />
        <p className="mt-2.5 text-small text-lead">{c.flowNote}</p>
      </div>

      {/* Band 3: 3-Column Highlights Grid + Stack Tags */}
      <Collapsible label="what I built" className="border-t border-rule pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="font-display text-title font-semibold text-ink">What I built</h4>
          <span className="font-mono text-caption text-lead">core platform</span>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {c.highlights.map((h) => (
            <li key={h.title} className="flex items-start gap-3 rounded-md border border-rule bg-sheet/75 p-4">
              <Mark name={h.icon} size="sm" />
              <div className="min-w-0">
                <p className="text-body font-semibold text-ink">{h.title}</p>
                <p className="mt-1 text-small leading-snug text-lead">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-rule pt-4">
          <span className="t-label mr-1 text-lead">Also:</span>
          <ul className="flex flex-wrap gap-2">
            {c.also.map((a) => <li key={a}><Tag>{a}</Tag></li>)}
          </ul>
        </div>
      </Collapsible>
    </article>
  );
}
