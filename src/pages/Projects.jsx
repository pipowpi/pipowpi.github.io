import { Fragment } from 'react';
import { HEAD, COURSE, PERSONAL } from '../data/projects.js';
import { Layout } from '../components/Layout.jsx';
import { ShowMeChart } from '../components/ShowMeChart.jsx';
import { LectureScribeVisual, RiscvTraceStrip, ShowMeContactSheet, SmirkSpecimenStrip } from '../components/ProjectVisuals.jsx';
import { DiagramSteps, StaticDiagram } from '../components/Diagram.jsx';
import { isLive } from '../data/posts.js';
import { Icon, PageHead, Section, StatusPill, Tag, TextLink, Wrap, cn, tone, useHref } from '../components/ui.jsx';

const NUM = new Intl.NumberFormat('en-US');
const toStatus = (s) => (s === 'done' ? 'passed' : s === 'live' ? 'running' : 'planned');
const statusLabel = (s) => (s === 'done' ? 'Completed' : s === 'live' ? 'In progress' : 'Planned');

const ALL_PROJECTS = [
  HEAD,
  ...COURSE.filter((p) => p.id === 'vlm'),
  ...COURSE.filter((p) => p.id !== 'vlm'),
  ...PERSONAL,
];

const DOMAINS = [
  { id: 'all', label: 'All' },
  { id: 'vision', label: 'Vision & 3D' },
  { id: 'multimodal', label: 'Multimodal & LLMs' },
  { id: 'systems', label: 'Systems & Hardware' },
];

const MEM_ENVELOPE = [
  { scale: 0.38, resident: 'FFmpeg · Silero VAD · MLX Whisper Large V3', disk: 'Raw lecture media & segment index' },
  { scale: 0.56, resident: 'Qwen3-VL (4B/8B) · GLM-OCR', disk: 'Whisper unloaded · ASR transcript checkpointed' },
  { scale: 0.90, resident: 'Qwen3.6 27B synthesis (peak envelope)', disk: 'VLM & OCR unloaded · board keyframes checkpointed' },
  { scale: 0.62, resident: 'Targeted verifier pass (flagged spans only)', disk: 'Draft notes & evidence pointers on disk' },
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

// Interactive WebGL2 FLAME vs. GNM neutral template comparison widget.
function HeadMeshViewer({ p }) {
  const href = useHref();
  return (
    <figure
      data-head-viewer
      data-flame-url={href('assets/meshes/flame.bin')}
      data-gnm-url={href('assets/meshes/gnm.bin')}
      className="head-viewer-stage overflow-hidden rounded-xl border border-rule bg-paper"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5 font-mono text-caption">
        <span className="font-medium text-ink">Why swap the mesh? Template topology</span>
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
  );
}

// Interactive Lecture Scribe 32 GB memory envelope scrubber widget.
function MemoryEnvelopeScrubber({ p, showOverview = true }) {
  const firstMem = MEM_ENVELOPE[0];
  return (
    <div className="flex flex-col gap-5">
      {showOverview && (
        <div className="rounded-xl border border-rule bg-paper p-4 md:p-5">
          <p className="mb-3 font-mono text-caption text-lead">How cross-modal verification works</p>
          <LectureScribeVisual />
        </div>
      )}

      <figure data-mem-scrubber className="overflow-hidden rounded-xl border border-rule bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5 font-mono text-caption">
          <span className="font-medium text-ink">Stage-isolated execution · click a stage</span>
          <span className="text-lead">32 GB unified memory ceiling</span>
        </div>

        <div className="border-b border-rule/70 bg-sheet/40 px-4 py-3.5 md:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-caption">
            <span className="text-ink">Resident: <strong className="font-medium text-accent" data-mem-resident>{firstMem.resident}</strong></span>
            <span className="text-lead" data-mem-disk>{firstMem.disk}</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-rule" aria-hidden="true">
            <div data-mem-bar className="mem-bar-fill h-full w-full rounded-full bg-accent" style={{ transform: `scaleX(${firstMem.scale})` }} />
          </div>
        </div>

        <ol className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 md:p-5" aria-label="Stage-isolated execution stages">
          {p.pipeline.map((st, idx) => {
            const env = MEM_ENVELOPE[idx] || firstMem;
            return (
              <li key={st.step} className="flex">
                <button
                  type="button"
                  data-mem-stage={idx}
                  data-mem-scale={env.scale}
                  data-mem-res={env.resident}
                  data-mem-dsk={env.disk}
                  aria-pressed={idx === 0 ? 'true' : 'false'}
                  className="mem-stage-btn flex w-full flex-col justify-between rounded-md border border-rule bg-sheet/65 p-3.5 text-left font-mono text-caption"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-accent">{st.step}</span>
                      <span className="text-lead">{st.note}</span>
                    </div>
                    <p className="mt-2 font-sans text-small font-semibold text-ink">{st.name}</p>
                  </div>
                  <p className="mt-2 font-sans text-caption leading-snug text-lead">{st.detail}</p>
                </button>
              </li>
            );
          })}
        </ol>
        <figcaption className="border-t border-rule/70 px-4 py-2.5 text-caption leading-snug text-lead">
          Disk checkpoints between phases with explicit model unloading between Whisper, VLM, and 27B synthesis stages.
        </figcaption>
      </figure>
    </div>
  );
}

// Universal 4-beat Spec Sheet rendered for EVERY project (scales to 30+ builds with zero bespoke templates):
// 1. Unified Header + Glance spec strip  2. Interactive Lab Widget slot  3. 2x2 Engineering Breakdown  4. Stack + Repo
function ProjectSheet({ p }) {
  const href = useHref();
  const breakdown = p.findings || p.architecture;
  const leadCopy = p.text || p.tagline;

  return (
    <article id={p.id} data-project-detail={p.id} style={tone(p.tone)} className="glass-card flex flex-col gap-7 py-2">
      {/* Beat 1: Unified Header + 4-column Glance Spec Strip */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-caption text-lead">{p.context}</p>
          <StatusPill status={toStatus(p.status)}>{statusLabel(p.status)}</StatusPill>
        </div>
        <h3 className="font-display text-h3 font-semibold leading-tight tracking-[-0.024em] text-ink md:text-h2" data-detail-title>{p.title}</h3>
        <p className="max-w-[68ch] text-body leading-relaxed text-lead">{leadCopy}</p>
      </div>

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

      {/* Beat 2: Optional Interactive Lab Widget Slot */}
      {p.id === HEAD.id && <HeadMeshViewer p={p} />}

      {p.benchmark && (
        <div className="flex flex-col gap-5">
          <ShowMeContactSheet halves={p.halves} />
          <ShowMeChart rows={p.benchmark} />
        </div>
      )}

      {p.id === 'riscv' && <RiscvTraceStrip />}

      {p.pipeline && <MemoryEnvelopeScrubber p={p} />}

      {!p.benchmark && !p.pipeline && p.id !== HEAD.id && p.id !== 'riscv' && p.diagram && (
        <figure className="well blueprint-well overflow-hidden px-4 py-3.5 md:px-5 md:py-4">
          <div className="blueprint-bar" aria-hidden="true">
            <span>{(p.diagramHeader || p.title).toUpperCase()}</span>
            <span className="text-accent">CLICK TO INSPECT</span>
          </div>
          <div className="-mx-4 overflow-x-auto px-4 py-2 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label={`${p.title} diagram`}>
            <StaticDiagram name={p.diagram} tone={p.tone} interactive className="mx-auto aspect-[440/200] w-full min-w-[420px] max-w-[440px]" />
          </div>
          <div className="mt-2 border-t border-rule/70 pt-3">
            <DiagramSteps name={p.diagram} tone={p.tone} compact className="justify-center" />
            <figcaption className="mt-2 text-caption text-lead">{p.diagramTitle}</figcaption>
          </div>
        </figure>
      )}

      {/* Beat 3: 2x2 Engineering Breakdown or Planned Spec Notes */}
      {breakdown && (
        <div className="grid grid-cols-1 gap-5 border-t border-rule pt-6 sm:grid-cols-2">
          {breakdown.slice(0, 4).map(([title, body]) => (
            <div key={title} className="flex flex-col gap-1.5">
              <h4 className="font-mono text-caption font-medium text-ink">{title}</h4>
              <p className="text-caption leading-relaxed text-lead">{body}</p>
            </div>
          ))}
        </div>
      )}

      {p.plannedNotes && (
        <dl className="grid grid-cols-1 gap-4 rounded-xl border border-rule bg-paper p-4 sm:grid-cols-3">
          {p.plannedNotes.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 border-t border-rule pt-3 first:border-t-0 first:pt-0 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 sm:first:border-l-0 sm:first:pl-0">
              <dt className="font-mono text-caption text-accent">{k}</dt>
              <dd className="text-caption leading-relaxed text-lead">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Beat 4: Stack Tags + Repository / Write-up Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        {p.tags && (
          <ul className="flex flex-wrap gap-2" aria-label={`${p.title} stack`}>
            {p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-4">
          {p.repo ? (
            <RepoLink href={p.repo} label={p.repoLabel || 'View on GitHub'} />
          ) : p.status === 'live' ? (
            <span className="font-mono text-caption text-lead">Repo &amp; write-up coming soon</span>
          ) : null}
          {p.link && isLive(p.link[1]) && <TextLink href={href(p.link[1])}>{p.link[0]}</TextLink>}
        </div>
      </div>
    </article>
  );
}

// Tier 2: Full-width horizontal lab-instrument split (matte surface, 2px hue rail, live interactive visual).
function ProjectStageRow({ p, index }) {
  const num = String(index + 1).padStart(2, '0');
  const summary = p.tagline || p.text || p.why;
  const dotClass = p.status === 'done' ? 'bg-pass' : p.status === 'live' ? 'bg-accent' : 'bg-queue';

  return (
    <article
      data-project-item
      data-project-domain={p.domain}
      data-project-status={p.status}
      style={tone(p.tone)}
      className="grid grid-cols-1 items-start gap-8 border-l-2 border-l-accent py-9 pl-5 md:py-11 md:pl-7 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center lg:gap-10"
    >
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="t-kicker text-lead">
            <span className="text-accent">{num} · {p.domainLabel}</span>
            <span className="hidden sm:inline"> · {p.context.split(' · ')[0]}</span>
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-caption text-ink">
            <span aria-hidden="true" className={cn('inline-block size-1.5 rounded-full', dotClass)} />
            <span>{statusLabel(p.status)}</span>
          </span>
        </div>

        <h3 className="mt-3 font-display text-h2 font-semibold leading-[1.12] tracking-[-0.026em] text-ink" data-project-title={p.id}>
          {p.title}
        </h3>
        <p className="mt-3 max-w-[54ch] text-body leading-relaxed text-lead">
          {summary}
        </p>

        {p.proof && (
          <p className="mt-4 font-mono text-caption font-medium text-accent">{p.proof}</p>
        )}
        <p className="mt-2 font-mono text-caption text-lead">
          {(p.tags || []).slice(0, 5).join(' · ')}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-project-open={p.id}
            data-project-card={p.id}
            aria-haspopup="dialog"
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-rule-strong bg-sheet px-4 py-2 text-small font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <span>Inspect full spec</span>
            <span aria-hidden="true">→</span>
          </button>
          <RepoLink href={p.repo} label="GitHub" />
        </div>
      </div>

      <div className="min-w-0">
        {p.benchmark ? (
          <ShowMeChart rows={p.benchmark} />
        ) : p.id === 'riscv' ? (
          <RiscvTraceStrip />
        ) : p.pipeline ? (
          <MemoryEnvelopeScrubber p={p} showOverview={false} />
        ) : p.diagram ? (
          <div className="well p-4">
            <StaticDiagram name={p.diagram} tone={p.tone} interactive className="mx-auto aspect-[440/200] w-full max-w-[440px]" />
          </div>
        ) : null}
      </div>
    </article>
  );
}

// Tier 1: Flagship full-bleed tinted scene (hard-capped to top 1–2 flagship builds).
function FlagshipHeadScene() {
  const p = HEAD;
  return (
    <section
      data-project-grid
      data-project-tier
      data-project-item
      data-project-domain={p.domain}
      data-project-status={p.status}
      data-hue="teal"
      aria-labelledby="flagship-head-title"
      className="scene border-y border-rule py-12 md:py-16"
    >
      <Wrap className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="t-kicker scene-kicker">01 · {p.domainLabel} · {p.context}</span>
            <span className="inline-flex items-center gap-1.5 text-caption font-medium text-ink">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-pass" />
              {statusLabel(p.status)}
            </span>
          </div>
          <h2 id="flagship-head-title" className="mt-3 font-display text-h1 font-semibold leading-[1.06] tracking-[-0.03em] text-ink md:text-display">
            {p.title}
          </h2>
          <p className="mt-4 max-w-[52ch] text-large leading-relaxed text-lead">{p.tagline}</p>
          {p.proof && <p className="mt-4 font-mono text-caption font-medium text-accent">{p.proof}</p>}
          <p className="mt-2 font-mono text-caption text-lead">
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
  const featured = ALL_PROJECTS.filter((p) => p.tier === 'featured');
  const ledger = ALL_PROJECTS.filter((p) => p.tier === 'ledger');

  return (
    <Layout active="projects">
      <Wrap>
        <PageHead
          eyebrow={<><span className="text-accent">02 / Projects</span> · Research &amp; Systems</>}
          title={<>Things I’m <em className="font-script italic font-normal tracking-[-0.01em] text-accent">building</em></>}
          aside={(
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by domain">
                {DOMAINS.map((d, i) => {
                  const count = d.id === 'all' ? ALL_PROJECTS.length : ALL_PROJECTS.filter((p) => p.domain === d.id).length;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      data-project-domain-filter={d.id}
                      aria-pressed={i === 0 ? 'true' : 'false'}
                      className="stack-lens-btn"
                    >
                      {d.label} ({count})
                    </button>
                  );
                })}
              </div>
              <p data-project-count aria-live="polite" className="font-mono text-caption text-lead">
                Showing {ALL_PROJECTS.length} of {ALL_PROJECTS.length} builds
              </p>
            </div>
          )}>
          Research builds from my MS at Stony Brook and independent systems work in multimodal AI and infrastructure. Select any build to open its full spec sheet.
        </PageHead>
      </Wrap>

      {/* Tier 1: Flagship Showcase (hard-capped at 1–2 builds) */}
      <FlagshipHeadScene />

      <Wrap>
        {/* Tier 2: Selected Builds (full-width horizontal lab-instrument splits) */}
        <div data-project-tier>
          <Section id="selected-builds" wide label="Selected builds" note="Live benchmarks, RTL timing, and local AI memory budgets" className="border-t-0">
            <div data-project-grid className="divide-y divide-rule border-y border-rule">
              {featured.map((p, i) => (
                <ProjectStageRow key={p.id} p={p} index={1 + i} />
              ))}
            </div>
          </Section>
        </div>

        {/* Tier 3: Lab Ledger (scales cleanly to 30+ archive, hackathon, and planned builds) */}
        {ledger.length > 0 && (
          <div data-project-tier>
            <Section id="lab-ledger" wide label="Lab ledger" note="Experiments, archive & planned builds">
              <div data-project-grid className="divide-y divide-rule border-y border-rule">
                {ledger.map((p) => {
                  const dotClass = p.status === 'done' ? 'bg-pass' : p.status === 'live' ? 'bg-accent' : 'bg-queue';
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-project-open={p.id}
                      data-project-card={p.id}
                      data-project-item
                      data-project-domain={p.domain}
                      data-project-status={p.status}
                      aria-haspopup="dialog"
                      className="group grid w-full cursor-pointer grid-cols-1 items-baseline gap-x-6 gap-y-2 py-4 text-left transition-colors hover:bg-sheet/50 md:grid-cols-[56px_minmax(0,1.25fr)_150px_minmax(0,1fr)_auto] md:px-3"
                    >
                      <span className="font-mono text-caption text-lead">{p.year}</span>
                      <span className="min-w-0">
                        <span className="block font-sans text-body font-semibold tracking-[-0.015em] text-ink group-hover:text-accent">{p.title}</span>
                        <span className="mt-0.5 block text-caption text-lead md:hidden">{p.proof || p.context}</span>
                      </span>
                      <span className="hidden font-mono text-caption text-lead md:inline">{p.domainLabel}</span>
                      <span className="hidden truncate text-caption text-lead md:inline">{p.proof || p.context}</span>
                      <span className="inline-flex items-center justify-between gap-3 md:justify-end">
                        <span className="inline-flex items-center gap-1.5 font-mono text-caption text-ink">
                          <span aria-hidden="true" className={cn('inline-block size-1.5 rounded-full', dotClass)} />
                          {statusLabel(p.status)}
                        </span>
                        <span aria-hidden="true" className="project-card-arrow font-mono text-caption text-lead group-hover:text-ink">→</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Section>
          </div>
        )}

        {/* Universal Project Spec Sheet Vault: static HTML for no-JS & instant modal mounting. */}
        <div hidden data-project-vault>
          {ALL_PROJECTS.map((p) => <ProjectSheet key={p.id} p={p} />)}
        </div>

        <dialog data-project-dialog className="project-sheet" aria-label="Project architecture details">
          <div className="project-sheet-inner">
            <div className="project-sheet-bar">
              <div className="flex shrink-0 items-center gap-2 font-mono text-caption text-lead">
                <button type="button" data-project-prev className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded border border-rule px-2.5 text-ink hover:border-rule-strong" aria-label="Previous project">
                  <span aria-hidden="true">←</span><span>Prev</span>
                </button>
                <button type="button" data-project-next className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded border border-rule px-2.5 text-ink hover:border-rule-strong" aria-label="Next project">
                  <span>Next</span><span aria-hidden="true">→</span>
                </button>
              </div>
              <p data-project-hud aria-live="polite" className="hidden min-w-0 truncate font-mono text-caption text-lead sm:block" />
              <button type="button" data-project-close className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-2 rounded border border-rule px-3 font-mono text-caption text-ink hover:border-rule-strong">
                <span>Close</span>
                <kbd className="hidden text-lead sm:inline">Esc</kbd>
              </button>
              <span aria-hidden="true" data-project-progress className="project-sheet-progress" />
            </div>
            <div data-project-dialog-body className="project-sheet-body" />
          </div>
        </dialog>
      </Wrap>
    </Layout>
  );
}
