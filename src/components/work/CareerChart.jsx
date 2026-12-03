import { CAREER } from '../../data/work.js';
import { rangeLabel } from '../../data/career.js';
import { Icon, cn, enDash, tone } from '../ui.jsx';

// The career chart: each role is a colored bar on a 2017 to 2027 axis, newest on top, so the
// promotions read as a staircase climbing to the right. A marker on each step says how the move
// happened (promoted, new company, pivot to the MS). The MS bar is striped (in progress), the next
// role is an open dashed slot. The list underneath is a plain <ol>
// with each role's full text for screen readers; the bars and labels are its visual layout.
const AXIS_FROM = 2017;
const MONTHS = (2027 - AXIS_FROM + 1) * 12;
const month = (s) => { const [y, m] = s.split('-').map(Number); return (y - AXIS_FROM) * 12 + (m - 1); };
const at = (n) => `${(n / MONTHS) * 100}%`;
const STEP = {
  promoted: { icon: 'up', text: 'Promoted' },
  switch: { icon: 'convert', text: 'New company, role and team' },
  pivot: { icon: 'book', text: 'Pivot to an MS' },
};
const ROW = 58;

export function CareerChart() {
  const years = Array.from({ length: 2027 - AXIS_FROM + 1 }, (_, i) => AXIS_FROM + i);
  return (
    <figure>
      <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label="Career chart (scrolls sideways on small screens)" data-scroll-end>
        <div className="relative min-w-[760px] pt-7">
          {/* Year lines */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-7 bottom-8">
            {years.map((y) => <span key={y} className="absolute top-0 bottom-0 border-l border-rule" style={{ left: at(month(`${y}-01`)) }} />)}
          </div>
          <ol className="relative" aria-label="Roles, newest first">
            {CAREER.map((r, i) => {
              const a = month(r.from);
              const b = month(r.to) + 1;
              const leftSide = (a + b) / 2 > MONTHS * 0.55; // label on whichever side has room
              const when = r.when || rangeLabel(r);
              const step = r.step && STEP[r.step];
              const bar = cn('@container absolute top-[13px] h-8 overflow-hidden rounded-md grow-x transition-[filter] duration-(--duration-fast) group-hover:brightness-110',
                r.kind === 'next' && 'border-2 border-dashed border-run');
              const fill = r.kind === 'study' ? 'dash-run' : r.kind === 'next' ? '' : 'bg-accent';
              const cues = r.cues && (
                <span className={cn('relative flex h-full items-center gap-1.5 px-2', r.kind === 'study' ? 'text-ink' : 'text-on-accent')}>
                  <span className={cn('flex shrink-0 items-center gap-1', r.kind === 'study' && 'rounded bg-sheet px-1 py-0.5')}>
                    {r.cues.map((c) => <Icon key={c} name={c} className="size-3.5" />)}
                  </span>
                  {r.tag && <span className="hidden truncate text-caption font-semibold @[110px]:inline">{r.tag}</span>}
                </span>
              );
              const inner = <>{fill && <span className={cn('absolute inset-0', fill)} />}{cues}</>;
              const style = { left: at(a), width: at(b - a), animationDelay: `${(CAREER.length - i) * 90}ms` };
              return (
                <li key={r.title} style={{ ...tone(r.tone), height: ROW }} className="group relative">
                  <span className="sr-only">{r.title}, {r.org}, {enDash(when)}.{step ? ` ${step.text}.` : ''}{r.focus ? ` Focus: ${r.focus}.` : ''}</span>
                  {r.href
                    ? <a href={r.href} aria-hidden="true" tabIndex={-1} className={bar} style={style} title={r.focus}>{inner}</a>
                    : <span aria-hidden="true" className={bar} style={style}>{inner}</span>}
                  {/* The step down to the previous role, with how the move happened */}
                  {step && (
                    <span aria-hidden="true" className="absolute" style={{ left: at(a), top: 29, height: ROW }}>
                      <span className="absolute top-0 bottom-0 left-0 border-l-2 border-dotted border-rule-strong" />
                      <span title={step.text} className="absolute top-1/2 left-0 inline-flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-rule-strong bg-sheet text-accent">
                        <Icon name={step.icon} className="size-3.5" />
                      </span>
                    </span>
                  )}
                  <span aria-hidden="true" className={cn('pointer-events-none absolute top-[9px] whitespace-nowrap leading-tight', leftSide ? 'pr-3 text-right' : 'pl-3')}
                    style={leftSide ? { right: `calc(100% - ${at(a)})` } : { left: at(b) }}>
                    <span className={cn('block text-small font-semibold', r.kind === 'next' ? 'text-run' : 'text-ink')}>{r.title}</span>
                    <span className="block text-caption text-lead">{r.org}, {enDash(when)}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          {/* Year axis */}
          <div aria-hidden="true" className="relative mt-1 h-8 border-t border-rule-strong">
            {years.map((y) => <span key={y} className="t-label absolute top-2 text-lead" style={{ left: at(month(`${y}-01`)) }}>{y}</span>)}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-caption text-lead">
        <span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">← Swipe back for earlier years</span>
        Four roles at Abzooba with three promotions, followed by a new company, role and team at NVIDIA, and then the MS at Stony Brook. Select a bar to read about that period.
      </figcaption>
    </figure>
  );
}
