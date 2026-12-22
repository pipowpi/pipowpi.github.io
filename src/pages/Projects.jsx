import { Fragment } from 'react';
import { HEAD, COURSE, PERSONAL } from '../data/projects.js';
import { Layout } from '../components/Layout.jsx';
import { ShowMeChart } from '../components/ShowMeChart.jsx';
import { LectureScribeVisual, RiscvTraceStrip, ShowMeContactSheet, SmirkSpecimenStrip } from '../components/ProjectVisuals.jsx';
import { DiagramSteps, StaticDiagram } from '../components/Diagram.jsx';
import { isLive } from '../data/posts.js';
import { Icon, Mark, PageHead, Section, StatusPill, Tag, TextLink, Wrap, cn, tone, useHref } from '../components/ui.jsx';

const NUM = new Intl.NumberFormat('en-US');
const toStatus = (s) => (s === 'done' ? 'passed' : s === 'live' ? 'running' : 'planned');
const statusLabel = (s) => (s === 'done' ? 'Completed' : s === 'live' ? 'In progress' : 'Planned');

const ALL_PROJECTS = [
  HEAD,
  ...COURSE.filter((p) => p.id === 'vlm'),
  ...COURSE.filter((p) => p.id !== 'vlm'),
  ...PERSONAL,
];

function RepoLink({ href, label = 'View on GitHub' }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center gap-1.5 font-mono text-caption font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] decoration-1 underline-offset-4 hover:decoration-accent">
      <span>{label}</span>
      <Icon name="external" className="size-3.5" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function HeadProject() {
  const href = useHref();
  const p = HEAD;
  return (
    <article id={p.id} data-project-detail={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-2">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-caption text-lead">{p.context}</p>
          <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
        </div>
        <h3 className="font-display text-h3 font-normal leading-tight text-ink md:text-h2" data-detail-title>{p.title}</h3>
        <p className="max-w-[68ch] text-body leading-relaxed text-lead">{p.tagline}</p>
      </div>

      {/* Interactive 3D neutral template comparison (Why swap FLAME for GNM?) */}
      <figure
        data-head-viewer
        data-flame-url={href('assets/meshes/flame.bin')}
        data-gnm-url={href('assets/meshes/gnm.bin')}
        className="head-viewer-stage overflow-hidden rounded-xl border border-rule bg-paper"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5 font-mono text-caption">
          <span className="font-semibold text-ink">Why swap the mesh? Template topology</span>
          <span className="text-lead">FLAME {NUM.format(p.vertices.flame)} vs. GNM {NUM.format(p.vertices.gnm)} verts</span>
        </div>

        <div className="relative aspect-[16/10] w-full min-h-[260px] select-none sm:aspect-[16/9]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-px -translate-x-1/2 bg-rule" />
          <canvas
            data-head-canvas
            tabIndex={0}
            role="img"
            aria-label="Interactive side-by-side 3D comparison of FLAME (5,023 vertices) and GNM (17,821 vertices) head meshes. Drag or use arrow keys to rotate both heads together."
            className="head-viewer-canvas block size-full"
          />
          <p data-head-status className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-caption text-lead">
            Loading 3D meshes…
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule px-4 py-2.5">
          <div className="inline-flex items-center gap-1 rounded-md border border-rule bg-sheet p-0.5" role="group" aria-label="Mesh rendering mode">
            <button type="button" data-head-mode="clay" aria-pressed="true" className="head-mode-btn">Clay</button>
            <button type="button" data-head-mode="wireframe" aria-pressed="false" className="head-mode-btn">Wireframe</button>
          </div>
          <span className="font-mono text-caption text-lead">Drag to rotate · Double-click to reset</span>
        </div>

        <figcaption className="border-t border-rule/70 px-4 py-2 text-caption leading-snug text-lead">
          Neutral template meshes of FLAME (Max Planck Society, non-commercial research) and GNM (Google, Apache-2.0).
        </figcaption>
      </figure>

      {p.findings && (
        <div className="grid grid-cols-1 gap-5 border-t border-rule pt-6 sm:grid-cols-2">
          {p.findings.map(([title, body]) => (
            <div key={title} className="flex flex-col gap-1.5">
              <h4 className="font-mono text-caption font-semibold text-ink">{title}</h4>
              <p className="text-caption leading-relaxed text-lead">{body}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
        </ul>
        <RepoLink href={p.repo} label="Full ablations, metrics & code on GitHub" />
      </div>
    </article>
  );
}

function ShowMeProject({ p }) {
  return (
    <article id={p.id} data-project-detail={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-2">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-caption text-lead">{p.context}</p>
          <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
        </div>
        <h3 className="font-display text-h3 font-semibold leading-tight text-ink md:text-h2" data-detail-title>{p.title}</h3>
        <p className="max-w-[68ch] text-body leading-relaxed text-lead">{p.tagline}</p>
      </div>

      <ShowMeContactSheet halves={p.halves} />

      <ShowMeChart rows={p.benchmark} />

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
        </ul>
        <RepoLink href={p.repo} label="Benchmark, code & full report on GitHub" />
      </div>
    </article>
  );
}

function FeaturedPersonalProject({ p }) {
  return (
    <article id={p.id} data-project-detail={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-2">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-caption text-lead">{p.context}</p>
          <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
        </div>
        <h3 className="font-display text-h3 font-semibold leading-tight text-ink md:text-h2" data-detail-title>{p.title}</h3>
        <p className="max-w-[68ch] text-body leading-relaxed text-lead">{p.tagline}</p>
      </div>

      <div className="rounded-xl border border-rule bg-paper p-4 md:p-5">
        <p className="mb-3 font-mono text-caption text-lead">How cross-modal verification works</p>
        <LectureScribeVisual />
      </div>

      <figure className="overflow-hidden rounded-xl border border-rule bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5 font-mono text-caption">
          <span className="font-semibold text-ink">Stage-isolated execution</span>
          <span className="text-lead">32 GB unified memory</span>
        </div>
        <ol className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 md:p-5" aria-label="Stage-isolated execution stages">
          {p.pipeline.map((st, idx) => (
            <li key={st.step} className={cn('flex flex-col justify-between rounded-md border p-3.5 font-mono text-caption',
              idx === p.pipeline.length - 1
                ? 'border-[color-mix(in_srgb,var(--accent)_55%,var(--rule))] bg-[color-mix(in_srgb,var(--accent)_8%,var(--sheet))]'
                : 'border-rule bg-sheet/65')}>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-accent">{st.step}</span>
                  <span className="text-lead">{st.note}</span>
                </div>
                <p className="mt-2 font-sans text-small font-semibold text-ink">{st.name}</p>
              </div>
              <p className="mt-2 font-sans text-caption leading-snug text-lead">{st.detail}</p>
            </li>
          ))}
        </ol>
        <figcaption className="border-t border-rule/70 px-4 py-2.5 text-caption leading-snug text-lead">
          Disk checkpoints between phases with explicit model unloading between Whisper, VLM, and 27B synthesis stages.
        </figcaption>
      </figure>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
        </ul>
        {p.repo ? (
          <RepoLink href={p.repo} label="Architecture & code on GitHub" />
        ) : (
          <span className="font-mono text-caption text-lead">Repo &amp; write-up coming soon</span>
        )}
      </div>
    </article>
  );
}

function FeaturedCourseProject({ p }) {
  return (
    <article id={p.id} data-project-detail={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-2">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-caption text-lead">{p.context}</p>
          <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
        </div>
        <h3 className="font-display text-h3 font-semibold leading-tight text-ink md:text-h2" data-detail-title>{p.title}</h3>
        <p className="max-w-[68ch] text-body leading-relaxed text-lead">{p.tagline}</p>
      </div>

      <RiscvTraceStrip />

      {p.glance && (
        <dl className="grid grid-cols-1 gap-4 rounded-xl border border-rule bg-paper p-4 sm:grid-cols-2 lg:grid-cols-4">
          {p.glance.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 border-t border-rule pt-3 first:border-t-0 first:pt-0 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 sm:first:border-l-0 sm:first:pl-0">
              <dt className="font-mono text-caption text-accent">{k}</dt>
              <dd className="text-caption leading-relaxed text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {p.architecture && (
        <div className="grid grid-cols-1 gap-4 border-t border-rule pt-6 sm:grid-cols-2">
          {p.architecture.map(([title, body]) => (
            <div key={title} className="flex flex-col gap-1.5">
              <h4 className="font-mono text-caption font-semibold text-ink">{title}</h4>
              <p className="text-caption leading-relaxed text-lead">{body}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
        </ul>
        <RepoLink href={p.repo} label="RTL & Verilator harness on GitHub" />
      </div>
    </article>
  );
}

function SmallProject({ p }) {
  const href = useHref();
  return (
    <article
      id={p.id}
      data-project-detail={p.id}
      style={tone(p.tone)}
      className={cn(
        'glass-card grid grid-cols-1 gap-7 py-2',
        p.diagram && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center lg:gap-8',
      )}
    >
      <div className="flex flex-col">
        <div className="flex items-start gap-3.5">
          <Mark name={p.icon} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="t-meta text-lead">{p.context}</p>
              <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
            </div>
            <h3 className="mt-1.5 font-display text-h3 font-semibold leading-snug text-ink" data-detail-title>{p.title}</h3>
          </div>
        </div>
        <p className="mt-3.5 max-w-[66ch] text-body leading-relaxed text-lead">{p.text}</p>
        {p.plannedNotes && (
          <dl className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-rule bg-paper p-4 sm:grid-cols-3">
            {p.plannedNotes.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 border-t border-rule pt-3 first:border-t-0 first:pt-0 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 sm:first:border-l-0 sm:first:pl-0">
                <dt className="font-mono text-caption text-accent">{k}</dt>
                <dd className="text-caption leading-relaxed text-lead">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.tags && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${p.title} stack`}>
            {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
          </ul>
        )}
        {(p.repo || (p.link && isLive(p.link[1]))) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <RepoLink href={p.repo} />
            {p.link && isLive(p.link[1]) && <TextLink href={href(p.link[1])}>{p.link[0]}</TextLink>}
          </div>
        )}
      </div>

      {p.diagram ? (
        <figure className="well blueprint-well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="blueprint-bar" aria-hidden="true">
            <span>{(p.diagramHeader || p.title).toUpperCase()}</span>
            <span className="text-accent">CLICK TO INSPECT</span>
          </div>
          <div className="-mx-4 overflow-x-auto px-4 py-2 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label={`${p.title} diagram (scrolls sideways on small screens)`}>
            <StaticDiagram name={p.diagram} tone={p.tone} interactive className="mx-auto aspect-[440/200] w-full min-w-[420px] max-w-[440px]" />
          </div>
          <div className="mt-2 border-t border-rule/70 pt-3">
            <DiagramSteps name={p.diagram} tone={p.tone} compact className="justify-center" />
            <figcaption className="mt-2 text-caption text-lead"><span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the full diagram →</span>{p.diagramTitle}</figcaption>
          </div>
          <ol className="sr-only">{(p.stages || p.loop.map((x) => [x, ''])).map(([a, b]) => <li key={a}>{a}{b && `: ${b}`}</li>)}</ol>
        </figure>
      ) : null}
    </article>
  );
}

function ProjectIndexCard({ p, index, wide = false }) {
  const num = String(index + 1).padStart(2, '0');
  const summary = p.tagline || p.text || p.why;
  const dotClass = p.status === 'done' ? 'bg-pass' : p.status === 'live' ? 'bg-accent' : 'bg-queue';
  const diagramName = p.diagram;

  return (
    <button
      type="button"
      data-project-open={p.id}
      data-project-card={p.id}
      aria-haspopup="dialog"
      className={cn(
        'project-card group overflow-hidden',
        wide && 'md:col-span-2 md:grid md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] md:items-stretch',
      )}
    >
      <div className="flex flex-1 flex-col justify-between p-6 md:p-8">
        <div>
          <div className="flex items-start justify-between gap-3 font-mono text-caption text-lead">
            <span className="min-w-0">
              {[num, ...p.context.split(' · ')].map((part, i) => (
                <Fragment key={i}>{i ? ' · ' : ''}<span className="whitespace-nowrap">{part}</span></Fragment>
              ))}
            </span>
            <span className="inline-flex shrink-0 items-center gap-2 text-ink">
              <span aria-hidden="true" className={cn('inline-block size-1.5 rounded-full', dotClass)} />
              <span>{statusLabel(p.status)}</span>
            </span>
          </div>
          <h3 className="mt-4 font-display text-h3 font-normal leading-snug text-ink md:text-h2" data-project-title={p.id}>
            {p.title}
          </h3>
          <p className="mt-3 max-w-[60ch] text-body leading-relaxed text-lead line-clamp-3">
            {summary}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="font-mono text-caption text-lead">
            {(p.tags || []).slice(0, 4).join(' · ')}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-caption font-medium text-lead group-hover:text-ink">
            <span>Inspect</span>
            <span aria-hidden="true" className="project-card-arrow">→</span>
          </span>
        </div>
      </div>

      {p.benchmark ? (
        <div
          className={cn('project-card-preview px-5 py-4 md:px-7 md:py-5', wide && 'flex items-center md:border-t-0 md:border-l')}
          aria-hidden="true"
        >
          <ShowMeChart rows={p.benchmark} compact />
        </div>
      ) : p.id === 'riscv' ? (
        <div
          className={cn('project-card-preview flex items-center px-5 py-5 md:px-6 md:py-6', wide && 'md:border-t-0 md:border-l')}
          aria-hidden="true"
        >
          <RiscvTraceStrip compact className="w-full" />
        </div>
      ) : diagramName ? (
        <div
          className={cn('project-card-preview px-6 py-5 md:px-8 md:py-6', wide && 'flex items-center md:border-t-0 md:border-l')}
          aria-hidden="true"
        >
          <StaticDiagram
            name={diagramName}
            className={cn('mx-auto w-full', wide ? 'aspect-[2/1] max-w-[440px]' : 'aspect-[440/200] max-w-[380px]')}
          />
        </div>
      ) : p.pipeline ? (
        <div
          className={cn('project-card-preview flex items-center px-5 py-5 md:px-6 md:py-6', wide && 'md:border-t-0 md:border-l')}
          aria-hidden="true"
        >
          <LectureScribeVisual compact className="w-full" />
        </div>
      ) : p.plannedNotes ? (
        <div
          className={cn('project-card-preview flex items-center px-5 py-5 md:px-6 md:py-6', wide && 'md:border-t-0 md:border-l')}
          aria-hidden="true"
        >
          <dl className="flex w-full flex-col gap-2.5 rounded-lg border border-rule bg-sheet/75 p-3.5 font-mono text-caption">
            {p.plannedNotes.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-3 border-t border-rule/60 pt-2 first:border-t-0 first:pt-0">
                <dt className="w-14 shrink-0 text-lead">{k}</dt>
                <dd className="truncate text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </button>
  );
}

function FlagshipHeadScene() {
  const p = HEAD;
  return (
    <section data-project-grid data-hue="teal" aria-labelledby="flagship-head-title" className="scene border-y border-rule py-12 md:py-16">
      <Wrap className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 font-mono text-caption">
            <span className="scene-kicker uppercase tracking-[0.06em]">01 · {p.context}</span>
            <span className="inline-flex items-center gap-1.5 text-ink">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-pass" />
              {statusLabel(p.status)}
            </span>
          </div>
          <h2 id="flagship-head-title" className="mt-3 font-display text-h1 font-normal leading-[1.06] tracking-tight text-ink md:text-display">
            {p.title}
          </h2>
          <p className="mt-4 max-w-[52ch] text-large leading-relaxed text-lead">{p.tagline}</p>
          <p className="mt-4 font-mono text-caption text-lead">
            {(p.tags || []).slice(0, 5).join(' · ')}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-project-open={p.id}
              data-project-card={p.id}
              aria-haspopup="dialog"
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-accent bg-accent px-5 py-2.5 text-body font-medium text-on-accent transition-opacity hover:opacity-92"
            >
              <span>Inspect 3D meshes &amp; full build</span>
              <span aria-hidden="true">→</span>
            </button>
            <RepoLink href={p.repo} label="GitHub" />
          </div>
        </div>

        <SmirkSpecimenStrip className="min-w-0" />
      </Wrap>
    </section>
  );
}

export default function Projects() {
  const orderedCourse = [
    ...COURSE.filter((p) => p.id === 'vlm'),
    ...COURSE.filter((p) => p.id !== 'vlm'),
  ];
  const activePersonal = PERSONAL.filter((p) => p.status !== 'planned');
  const plannedPersonal = PERSONAL.filter((p) => p.status === 'planned');

  return (
    <Layout active="projects">
      <Wrap>
        <PageHead
          eyebrow={<><span className="text-accent">02 / PROJECTS</span> · Research &amp; Systems</>}
          title={<>Things I’m <em className="font-script font-normal tracking-normal text-accent not-italic">building</em></>}
          aside={(
            <ul className="flex flex-wrap gap-3" aria-label="Legend">
              <li><StatusPill status="passed">Completed</StatusPill></li>
              <li><StatusPill status="running" /></li>
              <li><StatusPill status="planned" /></li>
            </ul>
          )}>
          Course projects from my MS at Stony Brook, and personal systems builds in multimodal AI and infrastructure. Select any build to inspect its architecture.
        </PageHead>
      </Wrap>

      {/* Flagship full-bleed teal scene for SMIRK-GNM */}
      <FlagshipHeadScene />

      <Wrap>
        <Section id="fall-2026" wide label="More course & research" note="Stony Brook University" className="border-t-0">
          <div data-project-grid className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            {orderedCourse.map((p, i) => (
              <ProjectIndexCard key={p.id} p={p} index={1 + i} />
            ))}
          </div>
        </Section>

        <Section id="personal" wide label="Personal" note="Built on my own time">
          <div data-project-grid className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            {activePersonal.map((p, i) => (
              <ProjectIndexCard key={p.id} p={p} index={orderedCourse.length + 1 + i} wide={activePersonal.length === 1} />
            ))}
          </div>

          {plannedPersonal.length > 0 && (
            <div className="mt-8 border-t border-rule pt-6">
              <p className="mb-3 font-mono text-caption text-lead">UP NEXT · PLANNED</p>
              <div className="flex flex-col gap-3">
                {plannedPersonal.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-project-open={p.id}
                    data-project-card={p.id}
                    aria-haspopup="dialog"
                    className="group flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 rounded-lg border border-rule bg-sheet/60 px-5 py-4 text-left transition-colors hover:border-rule-strong hover:bg-sheet"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-queue" />
                        <span className="font-display text-title font-normal text-ink group-hover:text-accent">{p.title}</span>
                        <span className="font-mono text-caption text-lead">· {p.context}</span>
                      </div>
                      <p className="mt-1 max-w-[68ch] text-small text-lead">{p.text}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-caption text-lead group-hover:text-ink">
                      <span>Notes</span>
                      <span aria-hidden="true" className="project-card-arrow">→</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>

        {/* Full project details: kept in static HTML for no-JS & deep inspection, zoomed into the dialog on click. */}
        <div hidden data-project-vault>
          {ALL_PROJECTS.map((p) => {
            if (p.id === HEAD.id) return <HeadProject key={p.id} />;
            if (p.benchmark) return <ShowMeProject key={p.id} p={p} />;
            if (p.pipeline) return <FeaturedPersonalProject key={p.id} p={p} />;
            if (p.architecture) return <FeaturedCourseProject key={p.id} p={p} />;
            return <SmallProject key={p.id} p={p} />;
          })}
        </div>

        <dialog data-project-dialog className="project-sheet" aria-label="Project architecture details">
          <div className="project-sheet-inner">
            <div className="project-sheet-bar">
              <div className="flex items-center gap-2 font-mono text-caption text-lead">
                <button type="button" data-project-prev className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded border border-rule px-2.5 text-ink hover:border-rule-strong" aria-label="Previous project">
                  <span aria-hidden="true">←</span><span>Prev</span>
                </button>
                <button type="button" data-project-next className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded border border-rule px-2.5 text-ink hover:border-rule-strong" aria-label="Next project">
                  <span>Next</span><span aria-hidden="true">→</span>
                </button>
              </div>
              <button type="button" data-project-close className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded border border-rule px-3 font-mono text-caption text-ink hover:border-rule-strong">
                <span>Close</span>
                <kbd className="hidden text-lead sm:inline">Esc</kbd>
              </button>
            </div>
            <div data-project-dialog-body className="project-sheet-body" />
          </div>
        </dialog>
      </Wrap>
    </Layout>
  );
}
