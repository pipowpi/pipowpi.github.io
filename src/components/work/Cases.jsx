import { PYTORCH_CI, XPRESSO } from '../../data/work.js';
import { isLive } from '../../data/posts.js';
import { DiagramSteps, StaticDiagram } from '../Diagram.jsx';
import { Collapsible, Glance, Mark, Tag, TextLink, enDash, tone, useHref } from '../ui.jsx';

// The two flagship case studies on /work/.
function CaseHead({ id, icon, c }) {
  return (
    <div className="flex items-start gap-4">
      <Mark name={icon} size="lg" />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-caption text-lead">
          <span className="font-semibold text-accent">{c.org}</span> · {enDash(c.dates)}
        </p>
        <h2 id={id} className="mt-1.5 font-display text-h3 font-semibold leading-tight md:text-h2">{c.title}</h2>
        <p className="t-meta mt-1 text-lead">{c.role}</p>
      </div>
    </div>
  );
}

export function PytorchCase() {
  const href = useHref();
  const c = PYTORCH_CI;
  return (
    <article id={c.id} style={tone('lime')} className="glass-card flex flex-col gap-8 py-2 pr-0 md:py-6 md:pr-4">
      {/* Band 1: 2-Column Hero (Narrative + Specs + Key Callout | Interactive Schematic Diagram) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-10">
        <div className="flex flex-col">
          <CaseHead id="nvidia-title" icon="gpu" c={c} />
          <Glance className="mt-6 lg:grid-cols-2" items={c.glance} />
          <div className="mt-6 border-l-2 border-accent pl-4">
            <p className="text-body font-semibold text-ink">{c.keyPiece.title}</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-small leading-snug text-lead">
              {c.keyPiece.points.map((pt) => (
                <li key={pt} className="relative pl-3.5">
                  <span aria-hidden="true" className="absolute top-[7px] left-0 inline-block size-1.5 rounded-full bg-accent" />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <figure className="well blueprint-well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="blueprint-bar" aria-hidden="true">
            <span>RTX CI · PULL DISPATCH</span>
            <span className="text-accent">CLICK TO INSPECT</span>
          </div>
          {/* Below 520px the labels would be too small to read, so the diagram keeps its size and scrolls sideways. */}
          <div className="-mx-4 overflow-x-auto px-4 py-2 md:mx-0 md:px-0 md:py-3" tabIndex={0} role="region" aria-label="Job flow diagram (scrolls sideways on small screens)">
            <StaticDiagram name="jobquery" tone="lime" interactive className="mx-auto aspect-[470/240] w-full min-w-[460px] max-w-[600px]" />
          </div>
          <div className="mt-2 border-t border-rule/70 pt-3">
            <DiagramSteps name="jobquery" tone="lime" compact className="justify-center" />
            <figcaption className="mt-2.5 text-caption text-lead"><span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the whole flow →</span>An RTX test run: GitHub asks for it, the pre-run gateway screens it, a runner inside the cluster pulls it over an outbound connection, and a fresh Windows VM with a VFIO RTX GPU runs it.</figcaption>
          </div>
        </figure>
      </div>

      {/* Band 2: Numbered Build Phases + Supporting Note */}
      <Collapsible label="how it came together" className="pt-2 md:pt-4">
        <h3 className="font-display text-title font-semibold text-ink">How it came together</h3>
        <ol className="mt-4 grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
          {c.phases.map(([t, s], i) => (
            <li key={t} className="border-t border-rule/70 pt-3.5">
              <p className="text-body font-semibold text-ink">
                <span className="mr-2 font-mono text-caption text-accent">{String(i + 1).padStart(2, '0')}</span>{t}
              </p>
              <p className="mt-1 text-small leading-relaxed text-lead">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-start justify-between gap-6 border-t border-rule/70 pt-5">
          <div className="max-w-[68ch]">
            <p className="text-body font-semibold text-ink">{c.also.title}</p>
            <p className="mt-1 text-small leading-relaxed text-lead">{c.also.text}</p>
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
  const headlineStats = c.stats.slice(0, 3);
  const moreStats = c.stats.slice(3);
  return (
    <article style={tone('teal')} id={c.id} className="glass-card flex flex-col gap-8 py-2 pr-0 md:py-6 md:pr-4">
      {/* Band 1: 2-Column Hero (Narrative + Specs + Top 3 Metrics | Interactive DataOps Diagram) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-10">
        <div className="flex flex-col">
          <CaseHead id="abzooba-title" icon="layers" c={c} />
          <Glance className="mt-6 lg:grid-cols-2" items={c.glance} />
          <dl className="mt-6 grid grid-cols-1 gap-3 border-y border-rule py-4 sm:grid-cols-3 sm:gap-5">
            {headlineStats.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between gap-4 border-t border-rule/60 pt-2.5 first:border-t-0 first:pt-0 sm:block sm:border-t-0 sm:border-l sm:border-rule sm:pt-0 sm:pl-3.5 sm:first:border-l-0 sm:first:pl-0">
                <dd className="t-metric shrink-0 text-accent">{s.value}<span className="ml-0.5 text-small text-lead">{s.suffix}</span></dd>
                <div className="text-right sm:mt-1 sm:text-left">
                  <dt className="text-caption font-medium leading-snug text-ink">{s.label}</dt>
                  <dd className="mt-0.5 text-caption leading-snug text-lead">{s.ctx}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <figure className="well blueprint-well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="blueprint-bar" aria-hidden="true">
            <span>DATAOPS · PACHYDERM + MINIO</span>
            <span className="text-accent">CLICK TO INSPECT</span>
          </div>
          <div className="-mx-4 overflow-x-auto px-4 py-2 md:mx-0 md:px-0 md:py-3" tabIndex={0} role="region" aria-label="Xpresso DataOps diagram (scrolls sideways on small screens)">
            <StaticDiagram name="dataops" tone="teal" interactive className="mx-auto aspect-[460/220] w-full min-w-[460px] max-w-[580px]" />
          </div>
          <div className="mt-2 border-t border-rule/70 pt-3">
            <DiagramSteps name="dataops" tone="teal" compact className="justify-center" />
            <figcaption className="mt-2.5 text-caption text-lead"><span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the whole flow →</span>DataOps layer: SQL, NoSQL and cloud connectors plus resumable WebSocket chunked upload/download stream into SHA-hashed Pachyderm and MinIO branches, feeding MLflow/DVC tracking and FastAPI + ONNX serving.</figcaption>
          </div>
        </figure>
      </div>

      {/* Band 2: Highlights + Remaining Metrics + Stack Tags */}
      <Collapsible label="what I built" className="pt-2 md:pt-4">
        {moreStats.length > 0 && (
          <dl className="mb-8 grid grid-cols-1 gap-3 border-b border-rule/70 pb-6 sm:grid-cols-3 sm:gap-5">
            {moreStats.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between gap-4 border-t border-rule/60 pt-2.5 first:border-t-0 first:pt-0 sm:block sm:border-t-0 sm:border-l sm:border-rule sm:pt-0 sm:pl-3.5 sm:first:border-l-0 sm:first:pl-0">
                <dd className="t-metric shrink-0 text-accent">{s.value}<span className="ml-0.5 text-small text-lead">{s.suffix}</span></dd>
                <div className="text-right sm:mt-1 sm:text-left">
                  <dt className="text-caption font-medium leading-snug text-ink">{s.label}</dt>
                  <dd className="mt-0.5 text-caption leading-snug text-lead">{s.ctx}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}
        <h3 className="font-display text-title font-semibold text-ink">What I built</h3>
        <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
          {c.highlights.map((h) => (
            <li key={h.title} className="border-t border-rule/70 pt-3.5">
              <p className="text-body font-semibold text-ink">{h.title}</p>
              <p className="mt-1 text-small leading-relaxed text-lead">{h.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-rule/70 pt-4">
          <span className="t-label mr-1 text-lead">Also:</span>
          <ul className="flex flex-wrap gap-2">
            {c.also.map((a) => <li key={a}><Tag>{a}</Tag></li>)}
          </ul>
        </div>
      </Collapsible>
    </article>
  );
}
