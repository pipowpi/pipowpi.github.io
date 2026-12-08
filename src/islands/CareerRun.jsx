import { useEffect, useRef, useState } from 'react';
import { clsx as cn } from 'clsx';
import { CAREER_STEPS } from '../data/home.js';
import { ERAS } from '../data/work.js';
import { CareerWalk } from '../components/CareerWalk.jsx';
import { ERA_STORY, StageArt } from '../components/work/Stages.jsx';
import { Chip, Icon, StatusPill, enDash, tone, useHref } from '../components/ui-core.jsx';
import { DeployIcon, PivotIcon, STATE_TEXT, StepIcon, SwitchIcon } from '../components/home/StepIcons.jsx';

// Unified Career Walkthrough + Live Stage Inspector (hydrated island on /work/).
// Click any stage in the CI pipeline (or use Prev / Next / Replay) to move the walker and inspect
// that stage's full layer depth, narrative, skills, and animated visual metaphor right below.
const RUN_END = CAREER_STEPS.findIndex((s) => s.kind === 'deploy') - 1; // the MS (index 6)
const DUR = CAREER_STEPS.map((s) => (s.kind === 'switch' ? 1100 : s.kind === 'pivot' ? 1500 : 1400));

// Maps the 5 stage indices in CAREER_STEPS to ERAS (skipping switch=3, pivot=5, deploy=7).
const STAGE_INDICES = CAREER_STEPS.map((s, i) => (s.kind === 'stage' ? i : -1)).filter((i) => i >= 0);
const STEP_TO_ERA = new Map(STAGE_INDICES.map((stepIdx, eraIdx) => [stepIdx, eraIdx]));

const CASE_LINK = {
  'era-2': { label: 'Read the Abzooba case study', href: '#abzooba' },
  'era-3': { label: 'Read the Abzooba case study', href: '#abzooba' },
  'era-4': { label: 'Read the Nvidia case study', href: '#nvidia' },
  'era-5': { label: 'See current projects', href: 'projects/' },
};

function eraIndexForStep(stepIdx) {
  if (STEP_TO_ERA.has(stepIdx)) return STEP_TO_ERA.get(stepIdx);
  for (let i = STAGE_INDICES.length - 1; i >= 0; i--) {
    if (STAGE_INDICES[i] <= stepIdx) return i;
  }
  return 0;
}

function stepState(i, at) {
  if (CAREER_STEPS[i].kind === 'deploy') return 'waiting';
  if (i < at) return 'done';
  if (i === at) return 'running';
  return 'queued';
}

function statusLine(at) {
  const cur = CAREER_STEPS[Math.max(at, 0)];
  if (at < 0) return 'queued: career.yml';
  if (cur.kind === 'switch') return 'switch: new company, new role, new team';
  if (cur.kind === 'pivot') return 'pivot: industry to an MS in computer vision and VLMs';
  const eraIdx = eraIndexForStep(at);
  const era = ERAS[eraIdx];
  const meta = ERA_STORY[era.id] || ERA_STORY['era-5'];
  const state = era.now ? 'running' : 'passed';
  return `stage ${meta.idx}/05 (${state}): ${cur.name} · Layer ${meta.depth}/5`;
}

function StagePanel({ era, href }) {
  const meta = ERA_STORY[era.id] || ERA_STORY['era-5'];
  const link = CASE_LINK[era.id];
  const targetHref = link ? (link.href.startsWith('#') ? link.href : href(link.href)) : null;

  return (
    <div id={era.id} style={tone(meta.tone)} className="grid grid-cols-1 gap-7 py-5 [contain:layout_style] md:py-7 lg:min-h-[340px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-10">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--accent)_45%,var(--rule))] px-2.5 py-0.5 font-mono text-caption font-semibold text-accent">
            <span aria-hidden="true" className={cn('inline-block size-1.5 rounded-full', era.now ? 'bg-run' : 'bg-pass')} />
            stage {meta.idx}/05 · {era.now ? 'running' : 'passed'}
          </span>
          <span className="font-mono text-caption text-lead">{enDash(era.years)} · {era.org}</span>
          {era.switch && <Chip variant="ink" icon="convert"><span className="sr-only">Switch: </span>{era.switch}</Chip>}
          {era.pivot && <Chip variant="outline" icon="book">{era.pivot}</Chip>}
        </div>

        <div className="stage-depth mt-2.5">
          <span className="stage-pips" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n} className={`stage-pip ${n <= meta.depth ? 'stage-pip-on' : ''}`} />
            ))}
          </span>
          <span>Layer {meta.depth}/5 · {meta.layer}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <div>
            <h3 className="font-display text-h3 font-semibold leading-snug text-ink">{era.title}</h3>
            <p className="mt-0.5 text-small text-lead">{era.role}</p>
          </div>
          {era.metric && (
            <p className="flex items-baseline gap-2">
              <span className="t-stat text-accent">{era.metric.value}</span>
              <span className="text-caption text-lead">{era.metric.label}</span>
            </p>
          )}
        </div>

        <ul className="mt-3.5 flex flex-col gap-2 text-body leading-snug text-ink">
          {era.work.map((item) => (
            <li key={item} className="relative pl-4">
              <span aria-hidden="true" className="absolute top-[9px] left-0 inline-block size-1.5 rounded-full bg-accent" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-3.5 font-mono text-caption text-lead" aria-label={`Skills, ${era.title}`}>
          {era.skills.join(' · ')}
        </p>

        {link && (
          <p className="mt-4">
            <a href={targetHref} className="inline-flex min-h-10 items-center gap-1.5 text-small font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] underline-offset-4 hover:decoration-accent">
              {link.label}
              <Icon name="arrow" className="size-4" />
            </a>
          </p>
        )}
      </div>

      <div className="well p-4 md:p-5">
        <StageArt id={era.id} />
      </div>
    </div>
  );
}

export default function CareerRun() {
  const href = useHref();
  const ref = useRef(null);
  const timers = useRef([]);
  const [at, setAt] = useState(RUN_END);
  const [played, setPlayed] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const motionOff = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.getAttribute('data-motion') === 'off';
  const cancel = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const settle = () => { cancel(); setAt(RUN_END); setPlayed(true); };

  const selectStep = (stepIdx) => {
    cancel();
    setPlayed(true);
    setAt(stepIdx);
  };

  const stepEra = (delta) => {
    const curEra = eraIndexForStep(at);
    const nextEra = (curEra + delta + STAGE_INDICES.length) % STAGE_INDICES.length;
    selectStep(STAGE_INDICES[nextEra]);
  };

  const play = (asked = false) => {
    cancel();
    if (!asked && motionOff()) { settle(); return; }
    setShowAll(false);
    setPlayed(false);
    setAt(0);
    let t = 0;
    for (let i = 1; i <= RUN_END; i++) {
      t += DUR[i - 1];
      timers.current.push(setTimeout(() => setAt(i), t));
    }
    timers.current.push(setTimeout(() => setPlayed(true), t + 300));
  };

  // Support direct hash links and top-of-page stack pills (#era-1 .. #era-5).
  useEffect(() => {
    const syncHash = () => {
      const m = window.location.hash.match(/^#era-([1-5])$/);
      if (m) {
        const idx = Number(m[1]) - 1;
        if (STAGE_INDICES[idx] !== undefined) {
          setShowAll(false);
          selectStep(STAGE_INDICES[idx]);
        }
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const mo = new MutationObserver(() => { if (motionOff()) settle(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    return () => { mo.disconnect(); cancel(); };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || motionOff() || !('IntersectionObserver' in window)) return undefined;
    if (/^#era-[1-5]$/.test(window.location.hash)) return undefined;
    setAt(-1);
    setPlayed(false);
    let started = false;
    let visible = false;
    const maybeStart = () => {
      if (started || !visible || document.hidden) return;
      started = true;
      io.disconnect();
      document.removeEventListener('visibilitychange', maybeStart);
      timers.current.push(setTimeout(() => play(), 400));
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      maybeStart();
    }, { threshold: 0.55 });
    io.observe(el);
    document.addEventListener('visibilitychange', maybeStart);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', maybeStart); };
  }, []);

  const activeEraIdx = eraIndexForStep(at);
  const activeEra = ERAS[activeEraIdx] || ERAS[ERAS.length - 1];

  return (
    <div ref={ref} className="glass-card py-2 pr-2 md:py-3 md:pr-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule/70 py-3">
        <p className="flex flex-wrap items-center gap-3 text-small">
          <StatusPill status="running">Running</StatusPill>
          <span translate="no" className="font-mono text-body text-ink">career.yml</span>
          <span className="hidden font-mono text-caption text-lead sm:inline">· select any stage to inspect</span>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={played ? () => play(true) : settle}
            className="replay t-label inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-lead hover:text-accent active:translate-y-px">
            <Icon name={played ? 'play' : 'arrow'} className="size-3.5" />{played ? 'Replay' : 'Skip'}
          </button>
          <button type="button" onClick={() => setShowAll((v) => !v)} aria-pressed={showAll}
            className="t-label inline-flex min-h-10 cursor-pointer items-center rounded-md border border-rule-strong bg-sheet/80 px-3 text-ink transition-colors hover:border-accent hover:text-accent">
            {showAll ? 'Single stage view' : 'Show all 5 chapters'}
          </button>
        </div>
      </div>

      <div className="border-b border-rule/70 px-2 pt-3 md:px-4 md:pt-4">
        <CareerWalk at={at} className="mx-auto block h-auto w-full max-w-[680px]" />
      </div>

      <ol data-at={at} className="grid grid-cols-1 border-b border-rule/70 py-5 md:py-6 xl:grid-cols-[repeat(3,minmax(0,1fr))_92px_minmax(0,1fr)_92px_repeat(2,minmax(0,1fr))]" aria-label="Career so far, as a build run">
        {CAREER_STEPS.map((s, i) => {
          const st = stepState(i, at);
          const next = CAREER_STEPS[i + 1];
          const isStage = s.kind === 'stage';
          const isSelected = isStage && STEP_TO_ERA.get(i) === activeEraIdx;
          const iconCls = cn('absolute top-0.5 left-0 xl:static xl:flex', st === 'done' && 'pop');
          const content = (
            <>
              {s.kind === 'switch' ? <SwitchIcon key={st} state={st} className={iconCls} />
                : s.kind === 'pivot' ? <PivotIcon key={st} state={st} className={iconCls} />
                : s.kind === 'deploy' ? <DeployIcon className={iconCls} />
                : <StepIcon key={st} state={st} className={iconCls} />}
              <p className={cn('t-chip transition-colors duration-(--duration-base) xl:mt-3',
                s.kind === 'switch' ? 'text-ink' : s.kind === 'pivot' || s.kind === 'deploy' ? 'text-accent' : st === 'running' ? 'text-run' : st === 'done' ? 'text-[var(--sc)]' : 'text-lead')}>
                {s.time}<span className="sr-only">, {s.kind === 'deploy' ? 'waiting for review' : s.kind === 'switch' || s.kind === 'pivot' ? s.kind : STATE_TEXT[st]}</span>
              </p>
              <p className="mt-0.5 text-body font-semibold leading-snug text-ink">{s.name}</p>
              {s.kind === 'deploy'
                ? <p className="mt-1"><Chip variant="dashed">{s.org}</Chip></p>
                : <p className="text-small font-medium text-ink/80">{s.org}</p>}
              {s.role && <p className="text-caption leading-snug text-lead">{s.role}</p>}
              {st === 'running' && i < RUN_END && isStage && <div className="relative mt-3 h-1 max-w-[160px] overflow-hidden rounded-sm bg-rule"><div className="busy-fill" /></div>}
            </>
          );

          return (
            <li key={s.name} style={{ '--sc': `var(--${s.tone})` }} className={cn('relative pb-5 pl-10 transition-opacity duration-(--duration-slow) last:pb-0 xl:pb-0 xl:pl-0 xl:pr-3', st === 'queued' && 'opacity-55')}>
              {next && (
                <span aria-hidden="true" className={cn('absolute top-7 bottom-1 left-[11px] w-0.5 xl:top-[11px] xl:bottom-auto xl:left-7 xl:right-1 xl:h-0.5 xl:w-auto',
                  next.kind === 'deploy' ? 'dash-run-yx opacity-60' : 'bg-rule-strong')}>
                  {next.kind !== 'deploy' && (
                    <span className={cn('absolute inset-0 origin-top bg-[var(--sc)] transition-transform duration-(--duration-slow) ease-[var(--ease-out)] xl:origin-left',
                      i < at ? 'scale-100' : 'scale-y-0 xl:scale-x-0 xl:scale-y-100')} />
                  )}
                </span>
              )}
              {isStage ? (
                <button
                  type="button"
                  onClick={() => { setShowAll(false); selectStep(i); }}
                  aria-current={isSelected && !showAll ? 'step' : undefined}
                  className={cn(
                    'block w-full cursor-pointer rounded-md p-2 -m-2 text-left transition-colors',
                    isSelected && !showAll
                      ? 'bg-[color-mix(in_srgb,var(--sc)_12%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--sc)_55%,transparent)]'
                      : 'hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)]',
                  )}
                >
                  {content}
                </button>
              ) : (
                <div>{content}</div>
              )}
            </li>
          );
        })}
      </ol>

      {showAll ? (
        <div className="divide-y divide-rule">
          {ERAS.map((era) => <StagePanel key={era.id} era={era} href={href} />)}
        </div>
      ) : (
        <StagePanel era={activeEra} href={href} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule/70 pt-3 pb-2">
        <p translate="no" className="font-mono text-small text-lead">
          <span className="text-run">&gt;</span> {statusLine(at)}
        </p>
        {!showAll && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => stepEra(-1)}
              className="t-label inline-flex min-h-10 cursor-pointer items-center rounded-md border border-rule-strong bg-sheet/80 px-3 text-ink transition-colors hover:border-accent hover:text-accent">
              ← Prev
            </button>
            <button type="button" onClick={() => stepEra(1)}
              className="t-label inline-flex min-h-10 cursor-pointer items-center rounded-md border border-rule-strong bg-sheet/80 px-3 text-ink transition-colors hover:border-accent hover:text-accent">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
