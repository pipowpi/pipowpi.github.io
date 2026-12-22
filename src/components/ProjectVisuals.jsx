import files from '../generated/files.json';
import { cn, useHref } from './ui.jsx';

// Annotated 3-frame contact sheet illustrating the two halves of ShowMe-Bench:
// 1) Can it show you? (pick the right photo and box the requested detail)
// 2) Does it know when it can't? (abstain when the detail is absent or unclear)
// Uses original studio contact-sheet images when present in assets/img/showme-cuff.png
// and assets/img/showme-neckline.png, paired with per-photo captions and box legends below.
export function ShowMeContactSheet({ halves, className }) {
  const href = useHref();
  if (!halves?.length) return null;
  const [positive, abstain] = halves;
  const hasPhotos = Boolean(files.showmeImages);

  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', className)}>
      {positive && (
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-rule bg-paper">
          <div className="flex items-center justify-between gap-2 border-b border-rule px-4 py-2 font-mono text-caption">
            <span className="truncate text-ink">{positive.title}</span>
            <span className="shrink-0 text-accent">Answerable</span>
          </div>

          {hasPhotos ? (
            <div>
              <div className="relative aspect-[16/8.6] w-full overflow-hidden bg-paper">
                <img
                  src={href('assets/img/showme-cuff.png')}
                  alt="Three studio photos of a white long-sleeve blouse showing gold, one-step, and two-step bounding boxes on the cuff"
                  loading="lazy"
                  decoding="async"
                  className="h-[112%] w-full object-cover object-top"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-rule/70 bg-sheet/50 px-3 py-2 font-mono text-caption text-ink">
                <span>photo 1: shows it</span>
                <span>photo 2: shows it</span>
                <span>photo 3: shows it</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-rule/60 px-3 py-2 font-mono text-caption text-lead">
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-xs border-2 border-pass" />
                  gold box
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-xs border-2 border-coral" />
                  one-step answer
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-xs border-2 border-blue-500" />
                  two-step answer
                </span>
              </div>
            </div>
          ) : (
            <div className="px-4 py-3.5" aria-hidden="true">
              <svg viewBox="0 0 300 84" className="block w-full h-auto" fill="none">
                <rect x="2" y="4" width="88" height="76" rx="6" className="fill-sheet stroke-rule-strong" strokeWidth="1" />
                <path d="M36 22 L46 18 L56 22 L66 30 L61 40 L57 37 L57 64 L35 64 L35 37 L31 40 L26 30 Z" className="stroke-lead" strokeWidth="1.2" opacity="0.55" />
                <text x="10" y="16" className="fill-lead font-mono" fontSize="9">01</text>

                <rect x="106" y="4" width="88" height="76" rx="6" className="fill-sheet stroke-accent" strokeWidth="1.2" />
                <path d="M126 18 L150 22 L170 46 L160 58 L138 38 L122 32 Z" className="stroke-ink" strokeWidth="1.3" opacity="0.78" />
                <rect x="148" y="37" width="24" height="24" rx="2" className="stroke-accent fill-accent/15" strokeWidth="1.5" />
                <text x="114" y="16" className="fill-accent font-mono" fontSize="9">02</text>

                <rect x="210" y="4" width="88" height="76" rx="6" className="fill-sheet stroke-rule-strong" strokeWidth="1" />
                <path d="M244 22 L254 20 L264 22 L273 30 L268 40 L264 38 L264 64 L244 64 L244 38 L240 40 L235 30 Z" className="stroke-lead" strokeWidth="1.2" opacity="0.55" />
                <text x="218" y="16" className="fill-lead font-mono" fontSize="9">03</text>
              </svg>
            </div>
          )}

          <div className="border-t border-rule/70 px-4 py-3">
            {positive.prompt && <p className="font-mono text-caption text-ink">“{positive.prompt}”</p>}
            <p className="mt-1.5 text-caption leading-relaxed text-lead">{positive.text}</p>
          </div>
        </div>
      )}

      {abstain && (
        <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-rule bg-paper">
          <div className="flex items-center justify-between gap-2 border-b border-rule px-4 py-2 font-mono text-caption">
            <span className="truncate text-ink">{abstain.title}</span>
            <span className="shrink-0 text-lead">Insufficient detail</span>
          </div>

          {hasPhotos ? (
            <div>
              <div className="relative aspect-[16/8.6] w-full overflow-hidden bg-paper">
                <img
                  src={href('assets/img/showme-neckline.png')}
                  alt="Three studio photos of a dark dress with an obscured neckline where one-step and two-step models still place boxes despite no valid box existing"
                  loading="lazy"
                  decoding="async"
                  className="h-[112%] w-full object-cover object-top"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-rule/70 bg-sheet/50 px-3 py-2 font-mono text-caption text-lead">
                <span>photo 1: not clear enough</span>
                <span>photo 2: not clear enough</span>
                <span>photo 3: not clear enough</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-rule/60 px-3 py-2 font-mono text-caption text-lead">
                <span className="text-ink">no correct box exists</span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-xs border-2 border-coral" />
                  one-step answer
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-xs border-2 border-blue-500" />
                  two-step answer
                </span>
              </div>
            </div>
          ) : (
            <div className="px-4 py-3.5" aria-hidden="true">
              <svg viewBox="0 0 300 84" className="block w-full h-auto" fill="none">
                <rect x="2" y="4" width="88" height="76" rx="6" className="fill-sheet stroke-rule" strokeWidth="1" />
                <path d="M36 22 L46 27 L56 22 L66 30 L61 40 L57 37 L57 64 L35 64 L35 37 L31 40 L26 30 Z" className="stroke-lead" strokeWidth="1.2" opacity="0.4" />
                <text x="10" y="16" className="fill-lead font-mono" fontSize="9" opacity="0.7">01</text>

                <rect x="106" y="4" width="88" height="76" rx="6" className="fill-sheet stroke-rule" strokeWidth="1" />
                <path d="M128 24 L172 24 L176 62 L124 62 Z" className="stroke-lead" strokeWidth="1.2" opacity="0.4" />
                <text x="114" y="16" className="fill-lead font-mono" fontSize="9" opacity="0.7">02</text>

                <rect x="210" y="4" width="88" height="76" rx="6" className="fill-sheet stroke-rule-strong" strokeWidth="1" strokeDasharray="4 3" />
                <circle cx="254" cy="36" r="11" className="stroke-lead" strokeWidth="1.2" opacity="0.65" />
                <line x1="246" y1="44" x2="262" y2="28" className="stroke-lead" strokeWidth="1.2" opacity="0.65" />
                <text x="254" y="64" textAnchor="middle" className="fill-lead font-mono" fontSize="9">Not shown</text>
              </svg>
            </div>
          )}

          <div className="border-t border-rule/70 px-4 py-3">
            {abstain.prompt && <p className="font-mono text-caption text-ink">“{abstain.prompt}”</p>}
            <p className="mt-1.5 text-caption leading-relaxed text-lead">{abstain.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact or full dual-issue cycle trace for RV64IMA RISC-V CPU showing Slot A and Slot B
// pairing in parallel across IF -> ID -> EX -> MEM -> WB in Verilator simulation.
export function RiscvTraceStrip({ compact = false, className }) {
  const cycles = ['C1', 'C2', 'C3', 'C4', 'C5'];
  const rows = [
    { slot: 'A', instr: 'ld x5, 0(x10)', stages: ['IF', 'ID', 'EX', 'MEM', 'WB'] },
    { slot: 'B', instr: 'add x6, x7, x8', stages: ['IF', 'ID', 'EX', '·', 'WB'] },
  ];

  if (compact) {
    return (
      <div className={cn('flex flex-col gap-2.5 rounded-lg border border-rule bg-sheet/80 p-3.5 font-mono text-caption', className)}>
        <div className="flex items-center justify-between gap-2 text-lead">
          <span className="text-ink">Verilator · 2-wide commit</span>
          <span className="inline-flex items-center gap-1.5 text-pass">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-pass" />
            <span>IPC 2.0</span>
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {rows.map((r) => (
            <div key={r.slot} className="grid grid-cols-[minmax(0,1fr)_repeat(5,28px)] items-center gap-1.5">
              <span className="truncate text-ink">
                <span className="mr-1.5 text-accent">{r.slot}</span>
                {r.instr}
              </span>
              {r.stages.map((st, idx) => (
                <span
                  key={`${r.slot}-${cycles[idx]}`}
                  className={cn(
                    'rounded border py-0.5 text-center',
                    st === 'EX'
                      ? 'border-accent/60 bg-accent/10 text-accent'
                      : st === '·'
                        ? 'border-rule/50 text-lead/50'
                        : 'border-rule bg-paper text-lead',
                  )}
                >
                  {st}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const cycleNotes = [
    'C1 · 2-wide fetch pulls both instructions in parallel from the 2-way I$ via the 16-entry ITLB.',
    'C2 · Static Slot A/B pairing confirms zero RAW hazard between x5 and x7/x8, issuing both together.',
    'C3 · Dual execute: effective address (x10 + 0) computes in Slot A while Slot B runs the ALU add.',
    'C4 · Slot A probes the 2-way D$ + Sv48 TLB while Slot B coasts to commit with no structural conflict.',
    'C5 · Dual in-order retire writes back x5 and x6 in the same clock cycle (IPC 2.0).',
  ];

  return (
    <div data-riscv-trace data-active-cycle="2" className={cn('overflow-hidden rounded-xl border border-rule bg-paper', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5 font-mono text-caption">
        <span className="font-medium text-ink">Dual-issue cycle scrubber · click C1–C5</span>
        <span className="inline-flex items-center gap-1.5 text-pass">
          <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-pass" />
          <span>DUAL_ISSUE = 1 · BP_ENABLE = 1</span>
        </span>
      </div>
      <div className="overflow-x-auto px-4 py-4">
        <div className="min-w-[480px]">
          <div className="grid grid-cols-[190px_repeat(5,minmax(0,1fr))] items-center gap-2 pb-2 font-mono text-caption text-lead">
            <span>Paired issue</span>
            {cycles.map((c, idx) => (
              <button
                key={c}
                type="button"
                data-riscv-cycle={idx}
                data-cycle-note={cycleNotes[idx]}
                aria-pressed={idx === 2 ? 'true' : 'false'}
                className="riscv-cycle-btn min-h-7 cursor-pointer rounded border border-transparent text-center transition-colors"
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {rows.map((r) => (
              <div key={r.slot} className="grid grid-cols-[190px_repeat(5,minmax(0,1fr))] items-center gap-2 font-mono text-caption">
                <div className="truncate">
                  <span className="text-accent">Slot {r.slot}</span>
                  <span className="ml-2 text-ink">{r.instr}</span>
                </div>
                {r.stages.map((st, idx) => (
                  <span
                    key={`${r.slot}-${cycles[idx]}`}
                    data-riscv-cell={idx}
                    data-active={idx === 2 ? '1' : '0'}
                    className={cn(
                      'riscv-cell rounded border py-1.5 text-center transition-colors',
                      st === '·'
                        ? 'border-rule/60 text-lead/60'
                        : 'border-rule bg-sheet/70 text-ink',
                    )}
                  >
                    {st}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div data-riscv-readout className="border-t border-rule/70 px-4 py-2.5 font-mono text-caption text-ink">
        {cycleNotes[2]}
      </div>
    </div>
  );
}

// Product-artifact showcase for Multimodal AI Lecture Scribe:
// Flagged board/audio discrepancy on the left -> Verified typeset LaTeX note sheet on the right.
export function LectureScribeVisual({ compact = false, className }) {
  return (
    <div className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-stretch', className)}>
      {/* Left plate: Cross-modal evidence & flagged conflict */}
      <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-rule bg-sheet/80 p-3.5">
        <div className="flex items-center justify-between gap-2 font-mono text-caption text-lead">
          <span>Captured evidence</span>
          <span className="text-accent">Conflict flagged</span>
        </div>
        <div className="rounded-md border border-rule/80 bg-paper px-3 py-2.5">
          <div className="flex items-center justify-between font-mono text-caption text-lead">
            <span>Board keyframe</span>
            <span>14:18</span>
          </div>
          <p className="mt-1 font-sans text-large font-semibold tracking-[-0.015em] text-ink">
            &Sigma;<sub>i</sub> a<sub>i</sub> x<sub>i</sub> <span className="rounded bg-coral/15 px-1 text-coral">=</span> b
          </p>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-t border-rule/60 pt-2 font-mono text-caption">
          <span className="shrink-0 text-lead">Audio 14:22</span>
          <span className="truncate text-ink">“wait, make that &le; b”</span>
        </div>
      </div>

      {/* Right plate: Rendered verified LaTeX note artifact */}
      <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-rule bg-sheet/80 p-3.5">
        <div className="flex items-center justify-between gap-2 font-mono text-caption">
          <span className="text-ink">{compact ? 'Compiled note' : 'Compiled LaTeX / PDF'}</span>
          <span className="inline-flex items-center gap-1.5 text-pass">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-pass" />
            <span>Verified</span>
          </span>
        </div>
        <div className="rounded-md border border-rule/80 bg-paper px-3 py-2.5">
          <p className="font-mono text-caption text-lead">Constraint 2.1</p>
          <p className="mt-1 font-sans text-large font-semibold tracking-[-0.015em] text-ink">
            &Sigma;<sub>i</sub> a<sub>i</sub> x<sub>i</sub> <span className="rounded bg-pass/15 px-1 text-pass">&le;</span> b
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-rule/60 pt-2 font-mono text-caption text-lead">
          <span>Provenance</span>
          <span className="text-ink">[14:18 · 14:22]</span>
        </div>
      </div>
    </div>
  );
}

const SMIRK_CASES = [
  {
    id: 'smile',
    label: 'Best · FEED smile',
    badge: 'Unseen subject',
    badgeTone: 'text-pass',
    note: 'Captures the open smile cleanly in both the 3D clay mesh and the reconstructed photo.',
  },
  {
    id: 'wink',
    label: 'Middle · OOD wink',
    badge: 'In the wild',
    badgeTone: 'text-accent',
    note: 'Holds the asymmetric wink, brow crease and mouth tension on an unseen internet photo.',
  },
  {
    id: 'frown',
    label: 'Limit · Extreme frown',
    badge: 'Next to improve',
    badgeTone: 'text-coral',
    note: 'Extreme out-of-distribution frown still softens the downward mouth curve, which emotion supervision targets next.',
  },
];

// Studio contact-sheet showcase for Real-Time 3D Face Reconstruction (SMIRK + GNM):
// Static 4-node schematic ribbon + 3-case switcher (Best / Middle / Limit) showing Input -> 3D Clay -> Neural RGB.
export function SmirkSpecimenStrip({ className }) {
  const href = useHref();
  const hasImages = Boolean(files.smirkSpecimens);

  return (
    <div data-smirk-strip data-smirk-view={hasImages ? 'wipe' : 'grid'} className={cn('overflow-hidden rounded-xl border border-rule bg-paper', className)}>
      {/* Case tabs + Wipe / 3-up view toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-rule px-4 py-2.5 font-mono text-caption">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-md border border-rule bg-sheet p-0.5" role="tablist" aria-label="Reconstruction examples">
          {SMIRK_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              data-smirk-tab={c.id}
              aria-selected={idx === 0 ? 'true' : 'false'}
              aria-pressed={idx === 0 ? 'true' : 'false'}
              className="head-mode-btn"
            >
              {c.label}
            </button>
          ))}
        </div>

        {hasImages && (
          <div className="inline-flex items-center gap-1 rounded-md border border-rule bg-sheet p-0.5" role="group" aria-label="Comparison view">
            <button type="button" data-smirk-view-btn="wipe" aria-pressed="true" className="head-mode-btn">Wipe</button>
            <button type="button" data-smirk-view-btn="grid" aria-pressed="false" className="head-mode-btn">3-up</button>
          </div>
        )}
      </div>

      {SMIRK_CASES.map((c, idx) => (
        <div key={c.id} data-smirk-panel={c.id} hidden={idx !== 0}>
          {/* 3-up studio contact sheet */}
          <div data-smirk-grid hidden={hasImages} className="grid grid-cols-3 gap-1.5 bg-paper p-2 sm:gap-2 sm:p-3">
            {[
              ['01 INPUT', 'input', `Input photo for ${c.label}`],
              ['02 GNM CLAY', 'clay', `Predicted 3D GNM clay mesh for ${c.label}`],
              ['03 NEURAL RGB', 'rgb', `Reconstructed RGB output for ${c.label}`],
            ].map(([stamp, part, alt]) => (
              <div key={part} className="relative overflow-hidden rounded-lg border border-rule bg-sheet/60">
                <span className="pointer-events-none absolute top-1.5 left-1.5 z-10 rounded bg-paper/85 px-1.5 py-0.5 font-mono text-caption text-ink backdrop-blur-xs">
                  {stamp}
                </span>
                {hasImages ? (
                  <img
                    src={href(`assets/img/smirk/${c.id}-${part}.webp`)}
                    alt={alt}
                    width={384}
                    height={384}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 p-3 text-center font-mono text-caption text-lead">
                    <span className="text-ink/70">{c.id}-{part}.webp</span>
                    <span className="text-lead/70">awaiting render</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Direct-manipulation Photo <-> 3D Clay split-wipe curtain */}
          {hasImages && (
            <div data-smirk-wipe className="bg-paper p-3 sm:p-4">
              <div className="smirk-wipe-stage relative mx-auto aspect-square w-full max-w-[320px] select-none overflow-hidden rounded-lg border border-rule" style={{ '--wipe': '50%' }}>
                <img
                  src={href(`assets/img/smirk/${c.id}-clay.webp`)}
                  alt={`Predicted 3D GNM clay mesh for ${c.label}`}
                  width={384}
                  height={384}
                  loading="lazy"
                  decoding="async"
                  className="block size-full object-cover"
                />
                <img
                  src={href(`assets/img/smirk/${c.id}-input.webp`)}
                  alt={`Input photo overlay for ${c.label}`}
                  width={384}
                  height={384}
                  loading="lazy"
                  decoding="async"
                  className="smirk-wipe-top pointer-events-none absolute inset-0 block size-full object-cover"
                />
                <span aria-hidden="true" className="smirk-wipe-line pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-accent">
                  <span className="absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent bg-paper font-mono text-caption text-accent shadow-md">↔</span>
                </span>
                <span className="pointer-events-none absolute top-2 left-2 z-10 rounded bg-paper/85 px-1.5 py-0.5 font-mono text-caption text-ink">PHOTO</span>
                <span className="pointer-events-none absolute top-2 right-2 z-10 rounded bg-paper/85 px-1.5 py-0.5 font-mono text-caption text-ink">GNM CLAY</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="50"
                  data-smirk-slider
                  aria-label={`Wipe between input photo and 3D GNM clay mesh for ${c.label}`}
                  className="smirk-wipe-range absolute inset-0 z-20 size-full cursor-ew-resize opacity-0"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 px-4 py-2.5 text-caption">
            <p className="leading-snug text-lead">{c.note}</p>
            <span className={cn('shrink-0 font-mono', c.badgeTone)}>{c.badge}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
