import { PYTORCH_CI, XPRESSO } from '../../data/work.js';
import { isLive } from '../../data/posts.js';
import { Flow } from '../Flow.jsx';
import { Diagram, DiagramSteps } from '../Diagram.jsx';
import { Collapsible, Glance, Mark, Tag, TextLink, enDash, tone, useHref } from '../ui.jsx';

// The two case studies. Inside each, the accent becomes that era's color (NVIDIA lime, Abzooba coral).
function CaseHead({ icon, c }) {
  return (
    <div className="flex items-start gap-4">
      <Mark name={icon} size="lg" />
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-h3 font-semibold leading-tight md:text-h2">{c.title}</h3>
        <p className="t-meta mt-2 text-lead"><span className="font-semibold text-ink">{c.org}</span>, {c.role}, {enDash(c.dates)}</p>
      </div>
    </div>
  );
}

export function PytorchCase() {
  const href = useHref();
  const c = PYTORCH_CI;
  return (
    <article id={c.id} style={tone('lime')} className="glass-card py-6 pr-2 md:py-7 md:pr-4">
      <CaseHead icon="gpu" c={c} />
      <Glance className="mt-6" items={c.glance} />
      <figure className="mt-7 well py-4 pl-4 pr-2 md:py-5 md:pl-6 md:pr-4">
        {/* Below 520px the labels would be too small to read, so the diagram keeps its size and scrolls sideways. */}
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label="Job flow diagram (scrolls sideways on small screens)">
          <Diagram name="jobquery" tone="lime" className="mx-auto aspect-[470/240] w-full min-w-[500px] max-w-[640px]" />
        </div>
        <DiagramSteps name="jobquery" tone="lime" className="mt-4 justify-center" />
        <figcaption className="mt-3 text-caption text-lead"><span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the whole flow →</span>An RTX test run: GitHub asks for it, the job waits in the job query service, a runner inside the cluster pulls it, and a fresh Windows VM with an RTX GPU runs it.</figcaption>
      </figure>
      <div className="mt-6 flex items-start gap-3.5 border-l-2 border-accent bg-[linear-gradient(90deg,var(--wash)_0%,transparent_100%)] py-3 pl-4 pr-2 md:py-3.5 md:pl-5">
        <Mark name="server" size="sm" />
        <div className="min-w-0">
          <p className="text-large font-semibold text-ink">{c.keyPiece.title}</p>
          <p className="mt-1 max-w-[72ch] text-body leading-relaxed text-lead">{c.keyPiece.text}</p>
        </div>
      </div>
      <Collapsible label="how it came together">
      <h4 className="mt-9 font-display text-title font-semibold">How it came together</h4>
      <ol className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-3">
        {c.phases.map(([t, s], i) => (
          <li key={t} className="flex gap-3">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-accent t-chip font-semibold text-accent">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{t}</p>
              <p className="text-small leading-snug text-lead">{s}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex items-start gap-3.5 border-t border-rule pt-5">
        <Mark name="gauge" size="sm" />
        <div className="min-w-0">
          <p className="text-body font-semibold text-ink">{c.also.title}</p>
          <p className="mt-0.5 text-small text-lead">{c.also.text}</p>
        </div>
      </div>
      {c.reading.some(([, to]) => isLive(to)) && (
        <>
          <p className="t-label mt-6 text-lead">Related writing</p>
          <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
            {c.reading.filter(([, to]) => isLive(to)).map(([label, to]) => <li key={to}><TextLink href={href(to)}>{label}</TextLink></li>)}
          </ul>
        </>
      )}
      </Collapsible>
    </article>
  );
}

export function XpressoCase() {
  const c = XPRESSO;
  return (
    <article style={tone('coral')} id={c.id} className="glass-card py-6 pr-2 md:py-7 md:pr-4">
      <CaseHead icon="layers" c={c} />
      <Glance className="mt-6" items={c.glance} />
      <Flow className="mt-7" nodes={c.flow} label="Xpresso.ai platform lifecycle" />
      <p className="mt-3 text-small text-lead">{c.flowNote}</p>
      <h4 className="mt-9 font-display text-title font-semibold">Results</h4>
      <dl className="mt-3 grid grid-cols-2 gap-x-5 md:gap-x-8 lg:grid-cols-3">
        {c.stats.map((s) => (
          <div key={s.label} className="flex flex-col border-t border-rule py-4">
            <dd className="order-1 t-stat text-ink">{s.value}<span className="ml-0.5 text-h4 text-lead">{s.suffix}</span></dd>
            <dt className="order-2 mt-2 text-body font-semibold text-ink">{s.label}</dt>
            <dd className="order-3 mt-0.5 text-small leading-snug text-lead">{s.ctx}</dd>
          </div>
        ))}
      </dl>
      <Collapsible label="what I built">
      <h4 className="mt-8 font-display text-title font-semibold">What I built</h4>
      <ul className="mt-3 grid grid-cols-1 gap-x-8 md:grid-cols-2 lg:grid-cols-3">
        {c.highlights.map((h) => (
          <li key={h.title} className="flex items-start gap-3 border-t border-rule py-4">
            <Mark name={h.icon} size="sm" />
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{h.title}</p>
              <p className="mt-0.5 text-small leading-snug text-lead">{h.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="t-label mt-6 text-lead">Also</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {c.also.map((a) => <li key={a}><Tag>{a}</Tag></li>)}
      </ul>
      </Collapsible>
    </article>
  );
}
