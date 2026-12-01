import { SITE } from '../../data/site.js';
import { HERO, LATEST, PHASE, NOW } from '../../data/home.js';
import { RESUME } from '../../data/assets.js';
import { Button, Icon, Mark, Sheet, TextLink, Wrap, cn, tone, useHref } from '../ui.jsx';
import { StepIcon, STATE_TEXT } from './StepIcons.jsx';
import { SiteMap } from './SiteMap.jsx';
import { HeroChip } from './HeroChip.jsx';

// Where this academic year stands: a four-stop track, the first stop running.
function PhaseTrack() {
  return (
    <ol className="grid grid-cols-4" aria-label="This academic year">
      {PHASE.map((p, i) => (
        <li key={p.when} className="relative min-w-0 pr-2">
          {i < PHASE.length - 1 && (
            <span aria-hidden="true" className={cn('absolute top-[11px] left-6 right-0 h-0.5',
              p.state === 'running' ? 'dash-run opacity-70' : 'bg-rule-strong')} />
          )}
          <StepIcon state={p.state} />
          <p className={cn('t-label mt-2.5', p.state === 'running' ? 'text-run' : 'text-ink')}>{p.when}</p>
          <p className="text-caption leading-snug text-lead"><span className="sr-only">{STATE_TEXT[p.state]}: </span>{p.what}</p>
        </li>
      ))}
    </ol>
  );
}

// The current phase: the MS, where the year stands, and what's being built and learned.
export function NowCard() {
  const href = useHref();
  return (
    <Sheet as="aside" aria-labelledby="now-title" className="grid grid-cols-1 gap-5 p-5 md:p-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
      <div>
        <h2 id="now-title" className="font-display text-h4 font-semibold leading-tight">Right now</h2>
        <p className="mt-2 text-small leading-relaxed text-lead">{HERO.lede[1]}</p>
      </div>
      <div className="lg:pt-1"><PhaseTrack /></div>
      <dl className="border-t border-rule lg:border-t-0">
        {NOW.map((r) => (
          <div key={r.k} style={tone(r.tone)} className="flex gap-3.5 border-b border-rule py-3 first:lg:pt-0 last:border-b-0 last:pb-0">
            <Mark name={r.icon} size="sm" />
            <div className="min-w-0">
              <dt className="t-label text-ink">{r.k}</dt>
              <dd className="mt-0.5 text-small leading-snug text-lead">
                {r.v}{r.href && <> <TextLink href={href(r.href)} className="whitespace-nowrap text-small">See projects</TextLink></>}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}

// Who Gopi is and his strongest recent work on the left, the π chip on the right (768px and up),
// then a row of section tiles across the full width.
export function Hero() {
  const href = useHref();
  return (
    <Wrap className="grid grid-cols-1 gap-x-14 gap-y-10 pt-10 pb-10 md:pt-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
      <div>
        <p className="text-title font-medium text-lead">{HERO.hello}</p>
        <h1 className="mt-3 font-display text-h2 font-semibold leading-[1.1] md:text-display">{HERO.title}</h1>
        <p className="mt-5 max-w-[58ch] text-large leading-relaxed text-lead">{HERO.lede[0]}</p>
        <a href={href(LATEST.href)} data-track="hero-latest" style={tone('lime')}
          className="tint group mt-6 flex max-w-[58ch] items-start gap-3.5 rounded-md border p-4 transition-colors duration-(--duration-fast)">
          <Mark name="gpu" size="sm" />
          <span className="min-w-0">
            <span className="t-label block text-accent">{LATEST.label}</span>
            <span className="mt-0.5 block text-large font-semibold leading-snug text-ink">{LATEST.text}</span>
            <span className="mt-1.5 inline-flex items-center gap-1 text-small font-medium text-accent underline decoration-[color-mix(in_srgb,var(--accent)_40%,transparent)] underline-offset-4 group-hover:decoration-accent">{LATEST.link}<Icon name="arrow" className="size-4" /></span>
          </span>
        </a>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button primary href={href('work/')} data-track="hero-work">See my work</Button>
          {RESUME && <Button href={href(RESUME)} download data-track="hero-resume"><Icon name="download" className="size-[18px]" />Resume</Button>}
          <Button href={`mailto:${SITE.email}`} data-track="hero-email"><Icon name="mail" className="size-[18px]" />Email me</Button>
        </div>
        <p className="mt-6 inline-flex items-center gap-2.5 text-small font-medium text-run">
          <span className="ping relative inline-block size-2 rounded-full bg-run" aria-hidden="true" />
          {SITE.availability}
        </p>
      </div>
      <HeroChip className="hidden md:mx-auto md:block md:w-full md:max-w-[480px] lg:max-w-none lg:self-center" />
      <div className="lg:col-span-2"><SiteMap /></div>
    </Wrap>
  );
}
