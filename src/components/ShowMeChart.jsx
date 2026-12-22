import { cn } from './ui.jsx';

// Real ShowMe-Bench G@0.5 grounding accuracy from the final Dec 10 report (Figure 2 & Table 1).
// Claude API models ran one-step only; four open models ran both one-step and two-step,
// with the single-photo oracle shown as a subtle ceiling tick in full mode.
export function ShowMeChart({ rows, compact = false, className }) {
  if (!rows?.length) return null;

  if (compact) {
    return (
      <div className={cn('flex w-full flex-col gap-2', className)} aria-hidden="true">
        <div className="flex items-center justify-between font-mono text-caption text-lead">
          <span>G@0.5 · 6 VLMs</span>
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-2 rounded-full bg-lead" />1-step
            </span>
            <span className="inline-flex items-center gap-1.5 text-accent">
              <span className="inline-block size-2 rounded-full bg-accent" />2-step
            </span>
          </span>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          {rows.map((r) => {
            const hasTwo = typeof r.twoStep === 'number';
            const left = hasTwo ? Math.min(r.oneStep, r.twoStep) : r.oneStep;
            const width = hasTwo ? Math.abs(r.twoStep - r.oneStep) : 0;
            const endVal = hasTwo ? r.twoStep : r.oneStep;
            return (
              <div key={r.model} className="grid grid-cols-[96px_minmax(0,1fr)_34px] items-center gap-2.5 font-mono text-caption">
                <span className="truncate text-lead">{r.short || r.model}</span>
                <div className="relative h-2.5">
                  <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-rule" />
                  {hasTwo && (
                    <span
                      className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-rule-strong"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  )}
                  <span
                    className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lead"
                    style={{ left: `${r.oneStep}%` }}
                  />
                  {hasTwo && (
                    <span
                      className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
                      style={{ left: `${r.twoStep}%` }}
                    />
                  )}
                </div>
                <span className="text-right tabular-nums text-ink">{Math.round(endVal)}%</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const ticks = [0, 20, 40, 60, 80, 100];
  const modes = [
    { id: 'all', label: 'All modes', note: 'Grounding accuracy (IoU ≥ 0.5) on 142 answerable requests across 134 product families. Two-step recovers roughly two-thirds of the gap to the oracle photo on Qwen3-VL.' },
    { id: 'one', label: '1-step', note: 'One-step ("pick photo + box in one pass"): Claude Opus 5.5 leads at 64.8%, while open models struggle to combine selection and localization (Qwen3-VL-4B 26.1%, 8B 20.4%).' },
    { id: 'two', label: '2-step', note: 'Two-step ("pick the photo, then box it"): lifts all four open models, with Qwen3-VL-4B jumping +26.0 pts to 52.1% and Qwen3-VL-8B jumping +26.1 pts to 46.5%.' },
    { id: 'oracle', label: 'Oracle ceiling', note: 'Single-photo oracle (handing the model the right image): upper bound reaches 75.4% on Sonnet 5.5 and 64.8% on Qwen3-VL-4B.' },
  ];

  return (
    <figure data-showme-chart data-showme-mode="all" className={cn('overflow-hidden rounded-xl border border-rule bg-paper', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3.5">
        <figcaption className="text-small font-semibold text-ink">
          Grounding accuracy (G@0.5) · Interactive mode filter
        </figcaption>
        <div className="inline-flex flex-wrap items-center gap-1 rounded-md border border-rule bg-sheet p-0.5" role="group" aria-label="Highlight benchmark evaluation mode">
          {modes.map((m, i) => (
            <button
              key={m.id}
              type="button"
              data-showme-mode-btn={m.id}
              data-mode-note={m.note}
              aria-pressed={i === 0 ? 'true' : 'false'}
              className="head-mode-btn"
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-4">
        <div className="hidden grid-cols-[148px_minmax(0,1fr)_196px] items-center gap-4 pb-2 font-mono text-caption text-lead sm:grid" aria-hidden="true">
          <span />
          <div className="relative h-4">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute top-0 -translate-x-1/2 tabular-nums"
                style={{ left: `${t}%` }}
              >
                {t}%
              </span>
            ))}
          </div>
          <span className="text-right">1-step → 2-step</span>
        </div>

        <ul className="divide-y divide-rule/70">
          {rows.map((r) => {
            const hasTwo = typeof r.twoStep === 'number';
            const hasOracle = typeof r.oracle === 'number';
            const left = hasTwo ? Math.min(r.oneStep, r.twoStep) : r.oneStep;
            const width = hasTwo ? Math.abs(r.twoStep - r.oneStep) : 0;
            const delta = hasTwo ? (r.twoStep - r.oneStep).toFixed(1) : null;
            return (
              <li
                key={r.model}
                className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[148px_minmax(0,1fr)_196px] sm:items-center sm:gap-4"
              >
                <div className="flex items-baseline justify-between gap-2 sm:block">
                  <span className="text-small font-medium text-ink">{r.model}</span>
                  <span className="font-mono text-caption tabular-nums text-lead sm:hidden">
                    {hasTwo ? (
                      <>
                        {r.oneStep.toFixed(1)}% → <span className="text-accent">{r.twoStep.toFixed(1)}%</span>
                      </>
                    ) : (
                      <>{r.oneStep.toFixed(1)}% · 1-step only</>
                    )}
                  </span>
                </div>

                <div className="relative h-5" aria-hidden="true">
                  {ticks.map((t) => (
                    <span
                      key={t}
                      className="absolute inset-y-0 w-px bg-rule/50"
                      style={{ left: `${t}%` }}
                    />
                  ))}
                  {hasOracle && (
                    <span
                      title={`Oracle photo: ${r.oracle.toFixed(1)}%`}
                      className="showme-mark-oracle absolute top-1/2 h-3.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/80 transition-opacity duration-200"
                      style={{ left: `${r.oracle}%` }}
                    />
                  )}
                  {hasTwo && (
                    <span
                      className="showme-mark-link absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-rule-strong transition-opacity duration-200"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  )}
                  <span
                    className="showme-mark-one absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lead transition-opacity duration-200"
                    style={{ left: `${r.oneStep}%` }}
                  />
                  {hasTwo && (
                    <span
                      className="showme-mark-two absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent transition-opacity duration-200"
                      style={{ left: `${r.twoStep}%` }}
                    />
                  )}
                </div>

                <div className="hidden items-baseline justify-end gap-2 font-mono text-caption tabular-nums sm:flex">
                  {hasTwo ? (
                    <>
                      <span className="showme-mark-one text-lead transition-opacity duration-200">{r.oneStep.toFixed(1)}%</span>
                      <span className="showme-mark-link text-lead transition-opacity duration-200" aria-hidden="true">→</span>
                      <span className="showme-mark-two font-medium text-accent transition-opacity duration-200">{r.twoStep.toFixed(1)}%</span>
                      <span className="showme-mark-two w-[54px] text-right text-pass transition-opacity duration-200">+{delta}</span>
                    </>
                  ) : (
                    <>
                      <span className="showme-mark-one text-ink transition-opacity duration-200">{r.oneStep.toFixed(1)}%</span>
                      <span className="text-lead">1-step only</span>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <p data-showme-note aria-live="polite" className="border-t border-rule/70 px-5 py-2.5 text-caption leading-snug text-lead">
        {modes[0].note}
      </p>
    </figure>
  );
}
