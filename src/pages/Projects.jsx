import { HEAD, COURSE, PERSONAL } from '../data/projects.js';
import { Layout } from '../components/Layout.jsx';
import { Flow } from '../components/Flow.jsx';
import { Diagram, DiagramSteps } from '../components/Diagram.jsx';
import { isLive } from '../data/posts.js';
import { ActionIcon, Chip, Collapsible, Glance, Mark, PageHead, Section, StatusPill, Tag, TextLink, Wrap, cn, tone, useHref } from '../components/ui.jsx';

const NUM = new Intl.NumberFormat('en-US');
const toStatus = (s) => (s === 'done' ? 'passed' : s === 'live' ? 'running' : 'planned');
const statusLabel = (s) => (s === 'done' ? 'Completed' : undefined);

function ProjectBadge({ badge }) {
  if (!badge) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--accent)_45%,var(--rule))] px-2.5 py-0.5 font-mono text-caption font-semibold text-accent">
      <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
      {badge}
    </span>
  );
}

function Checklist({ items, done }) {
  return (
    <ul className="mt-3 flex flex-col gap-2.5">
      {items.map((t) => (
        <li key={t} className={cn('relative pl-7 text-small leading-snug', done ? 'text-ink' : 'text-lead')}>
          <span aria-hidden="true" className={cn('absolute top-0.5 left-0 inline-flex size-4 items-center justify-center rounded-full',
            done ? 'bg-pass text-sheet' : 'border-2 border-dashed border-queue')}>
            {done && <svg viewBox="0 0 24 24" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
          </span>
          <span className="sr-only">{done ? 'Done: ' : 'Next: '}</span>{t}
        </li>
      ))}
    </ul>
  );
}

// Horizontal bar chart comparing mesh sizes.
function VertexChart({ flame, gnm }) {
  const max = Math.max(flame, gnm);
  const rows = [['FLAME', flame, false], ['GNM', gnm, true]];
  return (
    <figure>
      <figcaption className="text-body font-semibold text-ink">Mesh vertices</figcaption>
      <div className="mt-3 flex flex-col gap-3">
        {rows.map(([name, v, hot]) => (
          <div key={name} className="grid grid-cols-[64px_minmax(0,1fr)_72px] items-center gap-3">
            <span className="text-small font-medium text-lead">{name}</span>
            <span className="h-3 overflow-hidden rounded-sm bg-rule">
              <span className={cn('grow-x block h-full rounded-sm', hot ? 'bg-accent' : 'bg-lead')} style={{ width: `${(v / max) * 100}%` }} />
            </span>
            <span className="text-right text-body font-semibold tabular-nums lining-nums text-ink">{NUM.format(v)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-small leading-snug text-lead">GNM’s mesh is about {(gnm / flame).toFixed(1)}x denser, so landmarks and face masks have to be remapped.</p>
    </figure>
  );
}

function HeadProject() {
  const p = HEAD;
  const pct = Math.round((p.milestones.done / p.milestones.total) * 100);
  return (
    <article id={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-6 pr-2 md:py-7 md:pr-4">
      {/* Band 1: 2-Column Hero (Header + 2x2 Specs + Progress | Framed 3D Mesh Diagram) */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-8">
        <div className="flex flex-col">
          <div className="flex items-start gap-4">
            <Mark name={p.icon} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <ProjectBadge badge={p.badge} />
                <StatusPill status={toStatus(p.status)} />
              </div>
              <h3 className="mt-2 font-display text-h3 font-semibold leading-tight text-ink md:text-h2">{p.title}</h3>
              <p className="t-meta mt-1.5 text-lead">{p.context}</p>
            </div>
          </div>

          <Glance items={p.glance} className="mt-5 lg:grid-cols-2" />

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule/70 pt-4">
            <div className="h-2.5 w-full max-w-[260px] overflow-hidden rounded-sm bg-rule" role="progressbar" aria-valuemin={0} aria-valuemax={p.milestones.total} aria-valuenow={p.milestones.done} aria-label="Milestones done">
              <div className="grow-x h-full rounded-sm bg-accent" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-mono text-caption font-medium text-ink">{p.milestones.done} / {p.milestones.total} milestones</span>
          </div>

          <details className="group/d mt-3 border-t border-rule/70 pt-2.5">
            <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 text-small font-semibold text-ink hover:text-accent [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="inline-flex size-5 items-center justify-center rounded border border-rule-strong text-small leading-none text-accent">
                <span className="group-open/d:hidden">+</span><span className="hidden group-open/d:inline">−</span>
              </span>
              Why GNM
            </summary>
            <p className="mt-2 max-w-[66ch] text-small leading-relaxed text-lead">{p.why}</p>
          </details>
        </div>

        <figure className="well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="flex items-center justify-between border-b border-rule/70 pb-2.5 font-mono text-caption">
            <span className="inline-flex items-center gap-2 font-semibold text-accent">
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
              {p.diagramHeader}
            </span>
            <span className="hidden text-lead sm:inline">single-photo 3D fit</span>
          </div>
          <div className="py-5">
            <Diagram name="mesh" tone={p.tone} className="mx-auto aspect-[2/1] w-full max-w-[440px]" />
          </div>
          <figcaption className="border-t border-rule/70 pt-3 text-caption text-lead">From a single face photograph, the model reconstructs a 3D head mesh that includes its expression.</figcaption>
        </figure>
      </div>

      {/* Band 2: Full-Width Pipeline Flow */}
      <div className="border-t border-rule pt-6">
        <Flow nodes={p.flow} label="SMIRK pipeline with GNM swapped in" />
        <p className="mt-2.5 text-small text-lead">{p.flowNote}</p>
      </div>

      {/* Band 3: Quantitative Comparison + Progress Checklist + Stack */}
      <Collapsible label="metrics and milestones" className="border-t border-rule pt-6">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
          <VertexChart {...p.vertices} />
          <dl className="grid grid-cols-2 gap-5">
            {p.gnmParams.map((g) => (
              <div key={g.label} className="flex flex-col border-l border-rule pl-4">
                <dd className="order-1 t-stat text-accent">{g.value}</dd>
                <dt className="order-2 mt-1.5 text-caption leading-snug text-lead">GNM {g.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-rule pt-5 md:grid-cols-2">
          <div><h4 className="font-display text-title font-semibold text-ink">Done</h4><Checklist items={p.done} done /></div>
          <div><h4 className="font-display text-title font-semibold text-ink">Next</h4><Checklist items={p.next} /></div>
        </div>
        {p.tags && (
          <ul className="mt-6 flex flex-wrap gap-2 border-t border-rule pt-4" aria-label="Technologies">
            {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
          </ul>
        )}
      </Collapsible>
    </article>
  );
}

function FeaturedPersonalProject({ p }) {
  return (
    <article id={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-6 pr-2 md:py-7 md:pr-4">
      {/* Band 1: 2-Column Hero (Header + Problem + Specs | Stage-Isolated 32 GB Pipeline Schematic) */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:items-center lg:gap-8">
        <div className="flex flex-col">
          <div className="flex items-start gap-4">
            <Mark name={p.icon} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <ProjectBadge badge={p.badge} />
                <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
              </div>
              <h3 className="mt-2 font-display text-h3 font-semibold leading-tight text-ink md:text-h2">{p.title}</h3>
              <p className="t-meta mt-1.5 text-lead">{p.context}</p>
            </div>
          </div>

          <p className="mt-4 text-body leading-relaxed text-ink">{p.tagline}</p>

          <Glance items={p.glance} className="mt-5 lg:grid-cols-2" />

          <div className="mt-4 border-l-2 border-accent bg-[linear-gradient(90deg,var(--wash)_0%,transparent_100%)] py-3 pl-4 pr-2">
            <p className="font-mono text-caption font-semibold text-accent uppercase">Why build this</p>
            <p className="mt-1 text-small leading-relaxed text-lead">{p.problem}</p>
          </div>
        </div>

        <figure className="well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="flex items-center justify-between border-b border-rule/70 pb-2.5 font-mono text-caption">
            <span className="inline-flex items-center gap-2 font-semibold text-accent">
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
              {p.diagramHeader}
            </span>
            <span className="hidden text-lead sm:inline">checkpoint · unload</span>
          </div>
          <ol className="my-4 flex flex-col gap-2.5" aria-label="Stage-isolated execution stages">
            {p.pipeline.map((st, idx) => (
              <li key={st.step} className={cn('rounded-md border px-3.5 py-2.5 font-mono text-caption',
                idx === p.pipeline.length - 1
                  ? 'border-[color-mix(in_srgb,var(--accent)_55%,var(--rule))] bg-[color-mix(in_srgb,var(--accent)_10%,var(--sheet))]'
                  : 'border-rule bg-sheet/70')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    <span className="mr-2 text-accent">{st.step}</span>{st.name}
                  </span>
                  <span className="text-accent">{st.note}</span>
                </div>
                <p className="mt-1 text-lead">{st.detail}</p>
              </li>
            ))}
          </ol>
          <figcaption className="border-t border-rule/70 pt-3 font-mono text-caption text-lead">
            Stage-isolated execution: disk checkpoints between phases + explicit model unload to stay inside 32 GB unified memory.
          </figcaption>
        </figure>
      </div>

      {/* Band 2: Full-Width Lifecycle Flow + Systems Engineering Focus */}
      <div className="border-t border-rule pt-6">
        <Flow nodes={p.flow} label="Multimodal AI Lecture Scribe pipeline" />
        <p className="mt-2.5 text-small text-lead">{p.flowNote}</p>
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {p.focus.map(([title, desc]) => (
            <li key={title} className="rounded-md border border-rule bg-sheet/65 p-4">
              <p className="text-body font-semibold text-ink">{title}</p>
              <p className="mt-1 text-small leading-snug text-lead">{desc}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Band 3: Architecture Breakdown + Stack + Upcoming Links */}
      <Collapsible label="architecture details" className="border-t border-rule pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="font-display text-title font-semibold text-ink">Approach &amp; architecture</h4>
          <span className="font-mono text-caption text-lead">05 components</span>
        </div>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {p.architecture.map(([t, s], i) => (
            <li key={t} className="rounded-md border border-rule bg-sheet/65 p-4">
              <div className="flex items-center justify-between font-mono text-caption">
                <span className="font-semibold text-accent">0{i + 1}</span>
                <span className="inline-block size-1.5 rounded-full bg-accent" aria-hidden="true" />
              </div>
              <p className="mt-2 text-body font-semibold text-ink">{t}</p>
              <p className="mt-1 text-small leading-snug text-lead">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
          <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
            {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
          </ul>
          {p.upcomingLinks && (
            <div className="flex flex-wrap items-center gap-2">
              {p.upcomingLinks.map((lbl) => (
                <Chip key={lbl} variant="dashed">{lbl} · coming soon</Chip>
              ))}
            </div>
          )}
        </div>
      </Collapsible>
    </article>
  );
}

function SmallProject({ p }) {
  const href = useHref();
  return (
    <article id={p.id} style={tone(p.tone)} className="glass-card grid grid-cols-1 gap-7 py-6 pr-2 md:py-7 md:pr-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center lg:gap-8">
      <div className="flex flex-col">
        <div className="flex items-start gap-3.5">
          <Mark name={p.icon} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <ProjectBadge badge={p.badge} />
              <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
            </div>
            <h3 className="mt-2 font-display text-h3 font-semibold leading-snug text-ink">{p.title}</h3>
            <p className="t-meta mt-1 text-lead">{p.context}</p>
          </div>
        </div>
        <p className="mt-3.5 max-w-[66ch] text-body leading-relaxed text-lead">{p.text}</p>
        {p.tags && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${p.title} stack`}>
            {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
          </ul>
        )}
        {p.link && isLive(p.link[1]) && (
          <p className="mt-4"><TextLink href={href(p.link[1])}>{p.link[0]}</TextLink></p>
        )}
      </div>

      {p.diagram ? (
        <figure className="well overflow-hidden px-4 py-3.5">
          {p.diagramHeader && (
            <div className="flex items-center justify-between border-b border-rule/70 pb-2 font-mono text-caption">
              <span className="inline-flex items-center gap-2 font-semibold text-accent">
                <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
                {p.diagramHeader}
              </span>
              <span className="hidden text-lead sm:inline">interactive</span>
            </div>
          )}
          <div className="py-4">
            <Diagram name={p.diagram} tone={p.tone} className="mx-auto aspect-[440/200] w-full max-w-[440px]" />
          </div>
          <div className="border-t border-rule/70 pt-3">
            <DiagramSteps name={p.diagram} tone={p.tone} className="justify-center" />
            <figcaption className="mt-2 text-caption text-lead">{p.diagramTitle}</figcaption>
          </div>
          <ol className="sr-only">{(p.stages || p.loop.map((x) => [x, ''])).map(([a, b]) => <li key={a}>{a}{b && `: ${b}`}</li>)}</ol>
        </figure>
      ) : p.stages ? (
        <figure className="well overflow-hidden px-4 py-3.5">
          {p.diagramHeader && (
            <div className="flex items-center justify-between border-b border-rule/70 pb-2 font-mono text-caption">
              <span className="inline-flex items-center gap-2 font-semibold text-accent">
                <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
                {p.diagramHeader}
              </span>
              <span className="hidden text-lead sm:inline">4 stages</span>
            </div>
          )}
          <ol className="my-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2" aria-label={`${p.title}: build stages`}>
            {p.stages.map(([stage, desc], i) => (
              <li key={stage} className="rounded-md border border-rule bg-sheet/70 p-3">
                <p className="font-mono text-caption font-semibold text-accent">0{i + 1} · {stage}</p>
                <p className="mt-1 text-caption leading-snug text-lead">{desc}</p>
              </li>
            ))}
          </ol>
          <figcaption className="border-t border-rule/70 pt-2.5 text-caption text-lead">Static build pipeline: pre-rendered HTML with selective React island hydration.</figcaption>
        </figure>
      ) : null}
    </article>
  );
}

export default function Projects() {
  return (
    <Layout active="projects">
      <Wrap>
        <PageHead title={(<span className="inline-flex items-center gap-3"><ActionIcon kind="projects" className="size-10 md:size-11" /><span>Things I’m building</span></span>)}
          aside={(
            <ul className="flex flex-wrap gap-3" aria-label="Legend">
              <li><StatusPill status="passed">Completed</StatusPill></li>
              <li><StatusPill status="running" /></li>
              <li><StatusPill status="planned" /></li>
            </ul>
          )}>
          Course projects from my MS at Stony Brook, and personal systems builds in multimodal AI and infrastructure.
        </PageHead>

        <Section id="fall-2026" wide label="Fall 2026" note="Stony Brook University">
          <HeadProject />
          <div className="mt-8 grid grid-cols-1 gap-8">
            {COURSE.map((p) => <SmallProject key={p.id} p={p} />)}
          </div>
        </Section>

        <Section id="personal" wide label="Personal" note="Built on my own time">
          <div className="grid grid-cols-1 gap-8">
            {PERSONAL.map((p) => (p.architecture
              ? <FeaturedPersonalProject key={p.id} p={p} />
              : <SmallProject key={p.id} p={p} />))}
          </div>
        </Section>
      </Wrap>
    </Layout>
  );
}
