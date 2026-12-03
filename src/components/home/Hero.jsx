import { SITE } from '../../data/site.js';
import { HERO, LATEST } from '../../data/home.js';
import { RESUME } from '../../data/assets.js';
import { Button, Icon, Mark, Wrap, tone, useHref } from '../ui.jsx';
import { HeroChip } from './HeroChip.jsx';

// Who Gopi is and his strongest recent work on the left, the π chip on the right (768px and up).
export function Hero() {
  const href = useHref();
  return (
    <Wrap className="grid grid-cols-1 gap-x-14 gap-y-10 pt-10 pb-10 md:pt-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
      <div>
        <p className="text-title font-medium text-lead">{HERO.hello}</p>
        <h1 className="mt-3 font-display text-h2 font-semibold leading-[1.1] md:text-display">{HERO.title}</h1>
        <p className="mt-5 max-w-[58ch] text-large leading-relaxed text-lead">{HERO.lede[0]}</p>
        <p className="mt-3 max-w-[58ch] text-large leading-relaxed text-lead">{HERO.lede[1]}</p>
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
    </Wrap>
  );
}
