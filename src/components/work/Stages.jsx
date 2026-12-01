import { ERAS } from '../../data/work.js';
import { Chip, Collapsible, Tag, cn, enDash } from '../ui.jsx';

// Each era has its own stage color (the same as on the home page and in the career chart); the
// current one is dashed amber.
const ERA_TONE = ['bg-pink', 'bg-teal', 'bg-coral', 'bg-lime', 'dash-run'];
const ERA_TEXT = ['text-pink', 'text-teal', 'text-coral', 'text-lime', 'text-accent'];

export function Stages() {
  return (
    <>
      {/* Each era is a column; subgrid lines up the same row (dates, title, role, metric, work, skills)
          across columns so eras can be compared side by side. */}
      <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 xl:grid-cols-5">
        {ERAS.map((e, i) => (
          <li key={e.id} id={e.id} className="row-span-7 grid grid-rows-subgrid content-start pb-8 md:pb-10">
            <span className={cn('block h-1 w-full self-start rounded-sm', ERA_TONE[i])} aria-hidden="true" />
            <div className="mt-4">
              {e.switch && <p className="mb-1.5"><Chip variant="ink" icon="convert"><span className="sr-only">Switch: </span>{e.switch}</Chip></p>}
              {e.pivot && <p className="mb-1.5"><Chip variant="accent" icon="book" className="bg-transparent">{e.pivot}</Chip></p>}
              <p className="t-meta text-lead"><span className={cn('font-semibold', ERA_TEXT[i])}>{enDash(e.years)}</span>, {e.org}</p>
              <h3 className="mt-1 font-display text-title font-semibold leading-snug text-ink">{e.title}</h3>
            </div>
            <p className="text-small leading-snug text-lead">{e.role}</p>
            <p className={cn('mt-3 items-baseline gap-2 sm:min-h-7', e.metric ? 'flex' : 'hidden sm:flex')}>
              {e.metric && (
                <>
                  <span className="t-metric whitespace-nowrap text-ink">{e.metric.value}</span>
                  <span className="text-caption font-medium leading-snug text-lead">{e.metric.label}</span>
                </>
              )}
            </p>
            <Collapsible label="work and skills" className="clps-contents">
              <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-4 text-small leading-snug text-ink marker:text-rule-strong">
                {e.work.map((w) => <li key={w}>{w}</li>)}
              </ul>
              <p className="t-label mt-5 text-lead">Skills</p>
              <ul className="mt-1.5 flex flex-wrap content-start gap-1.5" aria-label={`Skills, ${e.title}`}>
                {e.skills.map((sk) => <li key={sk}><Tag>{sk}</Tag></li>)}
              </ul>
            </Collapsible>
          </li>
        ))}
      </ol>
    </>
  );
}
