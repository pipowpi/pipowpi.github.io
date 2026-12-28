import { NOW_PROJECTS } from '../../data/home.js';
import { COURSE } from '../../data/projects.js';
import { WORK_SUMMARIES } from '../../data/work.js';
import { ShowMeChart } from '../ShowMeChart.jsx';
import { StaticDiagram } from '../Diagram.jsx';
import { Icon, Wrap, cn, enDash, tone, useHref } from '../ui.jsx';

const SHOWME_ROWS = COURSE.find((p) => p.id === 'vlm')?.benchmark;
const WORK_HUE = { 'rtx-ci': 'lime', xpresso: 'teal' };

export function SelectedWork({ trackPrefix = 'selected', compact = false } = {}) {
  const href = useHref();
  return (
    <div className={cn(compact ? 'divide-y divide-rule border-y border-rule' : 'flex flex-col gap-4')}>
      {WORK_SUMMARIES.map((c) => (
        <article
          key={c.slug}
          id={c.id}
          style={tone(WORK_HUE[c.slug] || 'accent')}
          className={cn(
            'work-row group relative border-l-accent',
            compact
              ? 'grid grid-cols-1 gap-4 border-l-2 py-7 pl-5 pr-3 md:py-8 md:pl-6 md:pr-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10'
              : 'grid grid-cols-1 gap-6 rounded-xl border border-rule border-l-3 bg-sheet p-6 md:p-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-10',
          )}
        >
          <div className="min-w-0">
            <p className="t-kicker text-lead">
              <span className="text-accent">{c.org}</span> · {enDash(c.dates)}
            </p>
            <h3 className="mt-2 font-display text-h3 font-semibold leading-tight tracking-[-0.022em] text-ink">
              <a
                href={href(`work/${c.slug}/`)}
                data-track={`${trackPrefix}-${c.slug}`}
                className="transition-colors after:absolute after:inset-0 group-hover:text-accent"
              >
                {c.title}
              </a>
            </h3>
            <p className="mt-2 max-w-[58ch] text-body leading-relaxed text-lead">{c.summary}</p>
          </div>

          {!compact && (
            <dl className="grid grid-cols-3 gap-4 border-t border-rule pt-4 lg:border-t-0 lg:pt-0">
              {c.metrics.map(([val, label]) => (
                <div key={label} className="min-w-0 border-l border-rule pl-3 first:border-l-0 first:pl-0">
                  <dd className="t-metric text-ink">{val}</dd>
                  <dt className="mt-1 text-caption leading-snug text-lead">{label}</dt>
                </div>
              ))}
            </dl>
          )}

          <div className="lg:text-right">
            <span
              aria-hidden="true"
              className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] underline-offset-4 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:decoration-accent"
            >
              Overview<Icon name="arrow" className="size-4" />
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}

// Selected projects: each project is a full-width scene tinted from its own hue, with its real
// output beside the text. Scenes alternate sides; the colors come from the --scene-* tokens.
const FACES = ['wink', 'smile', 'frown'];

function SmirkGrid() {
  const href = useHref();
  return (
    <figure>
      <div className="grid grid-cols-3 gap-2">
        {FACES.flatMap((f) => [
          ['input', `Input photo, ${f}`],
          ['clay', `GNM clay render of the ${f}`],
          ['rgb', `Reconstruction of the ${f}`],
        ].map(([k, alt]) => (
          <img key={`${f}-${k}`} src={href(`assets/img/smirk/${f}-${k}.webp`)} alt={alt} width={224} height={224} loading="lazy" decoding="async"
            className="aspect-square w-full rounded-md object-cover" />
        )))}
      </div>
      <figcaption className="mt-2.5 grid grid-cols-3 font-mono text-caption text-lead">
        <span>photo</span><span className="text-center">GNM clay</span><span className="text-right">reconstruction</span>
      </figcaption>
    </figure>
  );
}

function SceneVisual({ p }) {
  if (p.id === 'head-reconstruction') return <SmirkGrid />;
  return (
    <div className="scene-panel rounded-lg p-4 md:p-5">
      {/* The compact chart and trace are drawn for small cards, so they're scaled up to fill the scene. */}
      <div className="lg:[zoom:1.3]">
        {p.id === 'vlm' && SHOWME_ROWS
          ? <ShowMeChart rows={SHOWME_ROWS} compact />
          : <StaticDiagram name={p.diagram} tone="accent" interactive={false} className={`w-full ${p.aspect}`} />}
      </div>
    </div>
  );
}

export function NowProjects() {
  const href = useHref();
  return (
    <div>
      {NOW_PROJECTS.map((p, i) => (
        <article key={p.id} data-hue={p.hue} className="scene py-14 md:py-20">
          <Wrap className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className={cn('min-w-0', i % 2 && 'lg:order-2')}>
              <p className="t-kicker scene-kicker">{p.kicker}</p>
              <h3 className="mt-3 font-display text-h1 font-semibold leading-[1.06] tracking-[-0.03em] md:text-display">
                <a href={href(`projects/#${p.id}`)} data-track={`now-${p.id}`} className="hover:text-accent">{p.title}</a>
              </h3>
              <p className="mt-4 max-w-[46ch] text-large leading-relaxed text-lead">{p.text}</p>
              {p.stats?.length > 0 && (
                <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4">
                  {p.stats.map(([val, label]) => (
                    <div key={label} className="max-w-[16ch]">
                      <dd className="t-stat">{val}</dd>
                      <dt className="mt-1.5 text-caption leading-snug text-lead">{label}</dt>
                    </div>
                  ))}
                </dl>
              )}
              <a href={href(`projects/#${p.id}`)} data-track={`now-${p.id}`}
                className="mt-7 inline-flex min-h-10 items-center gap-1.5 font-medium text-accent underline underline-offset-4">
                Inspect the build<Icon name="arrow" className="size-4" />
              </a>
            </div>
            <div className={cn('min-w-0', i % 2 && 'lg:order-1')}><SceneVisual p={p} /></div>
          </Wrap>
        </article>
      ))}
    </div>
  );
}
