import { SITE, NAV, SECTION_TONE } from '../data/site.js';
import { POSTS } from '../data/posts.js';
import { RESUME } from '../data/assets.js';
import BUILD from '../generated/build.json';
import { Button, Icon, MotionToggle, PiMark, ThemeToggle, Wrap, cn, tone, useHref } from './ui.jsx';

// Subtle ambient radial backdrop; the WebGL2 terrain owns the Home canvas.
function Backdrop({ page }) {
  return <div className="backdrop-fallback" data-page={page} aria-hidden="true" />;
}

function Header({ active }) {
  const href = useHref();
  return (
    <header className="sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)] border-rule bg-[var(--header)] backdrop-blur-sm">
      <Wrap className="flex items-center justify-between gap-3 py-3">
        <a className="flex items-center gap-3 text-ink" href={href('')} aria-label={`${SITE.name}, home`}>
          <span className="inline-flex size-9 items-center justify-center rounded-md bg-accent text-on-accent"><PiMark className="size-6" /></span>
          <span className="hidden font-sans text-large font-semibold tracking-[-0.015em] md:inline" translate="no">{SITE.name}</span>
        </a>
        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label="Main">
            <ul className="flex">
              {NAV.filter((n) => n.key !== 'writing' || POSTS.length > 0).map((n) => (
                <li key={n.key} style={tone(SECTION_TONE[n.key])}>
                  <a href={href(n.href)} aria-current={active === n.key ? 'page' : undefined}
                    className={cn('relative inline-flex min-h-10 items-center px-2 text-small font-medium sm:px-3 sm:text-body',
                      active === n.key ? 'text-ink after:absolute after:inset-x-2 after:-bottom-[13px] after:h-[3px] after:bg-accent sm:after:inset-x-3' : 'text-lead hover:text-ink')}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" data-palette-open aria-label="Jump to a page, project or post" aria-keyshortcuts="Control+K Meta+K /"
            className="hidden min-h-10 cursor-pointer items-center gap-2 rounded-md border border-rule-strong px-2.5 text-small text-lead transition-colors duration-(--duration-fast) hover:border-accent hover:text-accent sm:inline-flex">
            <Icon name="search" className="size-4" /><kbd data-kbd-hint className="hidden font-mono text-caption md:inline">⌘K</kbd>
          </button>
          {RESUME && (
            <a href={href(RESUME)} download data-track="header-resume" className="hidden min-h-10 items-center gap-1.5 rounded-md border border-rule-strong px-3 text-small font-medium text-ink transition-colors duration-(--duration-fast) hover:border-accent hover:text-accent sm:inline-flex">
              <Icon name="download" className="size-4" />Resume
            </a>
          )}
          <ThemeToggle />
        </div>
      </Wrap>
    </header>
  );
}

const BUILD_DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
// The site's own pipeline, in one line: when and from which commit this copy was built and tested.
function BuildStamp() {
  if (!BUILD.ci) return <p className="text-caption text-lead">Local build</p>;
  const date = BUILD_DATE.format(new Date(`${BUILD.date}T12:00:00Z`));
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-caption text-lead">
      <span aria-hidden="true" className="inline-block size-2 rounded-full bg-pass" />
      <span>Built and tested on {date} from commit</span>
      <a href={BUILD.commitUrl} className="inline-flex min-h-6 items-center font-mono text-ink underline decoration-rule-strong underline-offset-4 hover:text-accent" target="_blank" rel="noopener noreferrer">{BUILD.sha}<span className="sr-only"> (opens in a new tab)</span></a>
      {BUILD.runUrl && <a href={BUILD.runUrl} className="inline-flex min-h-6 items-center underline decoration-rule-strong underline-offset-4 hover:text-accent" target="_blank" rel="noopener noreferrer">see the run<span className="sr-only"> (opens in a new tab)</span></a>}
    </p>
  );
}

function FooterResume() {
  const href = useHref();
  return <a className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink hover:text-accent" href={href(RESUME)} download data-track="footer-resume">Resume<Icon name="download" className="size-4" /></a>;
}

function Footer({ full = false }) {
  if (!full) {
    return (
      <footer className="band-well mt-6 border-t border-rule" data-build-sha={BUILD.ci ? BUILD.sha : 'local'}>
        <Wrap className="flex flex-col gap-5 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-small">
              <a className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent hover:underline" href={`mailto:${SITE.email}`} data-track="footer-email">
                <Icon name="mail" className="size-4" />{SITE.email}
              </a>
              <a className="inline-flex min-h-10 items-center gap-1.5 font-medium text-ink hover:text-accent" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn<Icon name="external" className="size-3.5" /><span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a className="inline-flex min-h-10 items-center gap-1.5 font-medium text-ink hover:text-accent" href={SITE.github} target="_blank" rel="noopener noreferrer">
                GitHub<Icon name="external" className="size-3.5" /><span className="sr-only"> (opens in a new tab)</span>
              </a>
              {RESUME && <FooterResume />}
            </div>
            <div className="flex items-center gap-3">
              <button type="button" data-xray-toggle aria-pressed="false" title="Toggle layout X-Ray overlay (Shift+X)" className="t-label inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-mono text-lead hover:text-accent">Inspect</button>
              <a href="#main" className="t-label inline-flex min-h-10 items-center text-lead hover:text-accent">Back to top</a>
              <MotionToggle />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule/60 pt-4">
            <p className="text-caption text-lead">{SITE.name}, {SITE.location} · <span className="text-ink">{SITE.availability}</span></p>
            <BuildStamp />
          </div>
        </Wrap>
      </footer>
    );
  }

  return (
    <footer className="band-well mt-6 border-t border-rule" data-build-sha={BUILD.ci ? BUILD.sha : 'local'}>
      <Wrap className="grid grid-cols-1 gap-x-10 gap-y-6 py-12 lg:grid-cols-[180px_minmax(0,1fr)]">
        <h2 className="font-display text-h4 font-semibold leading-tight tracking-[-0.02em]">Contact</h2>
        <div>
          <p className="max-w-[24ch] font-display text-h2 font-semibold leading-tight tracking-[-0.028em] md:text-h1">If you’re hiring, I’d like to <em className="font-script italic font-normal tracking-[-0.01em] text-accent">hear from you.</em></p>
          <p className="mt-3 max-w-[60ch] text-body text-lead">I’m looking for a full-time role in systems, infrastructure or applied AI starting in June 2027. Email is the fastest way to reach me, and I’m happy to go into more detail on any of the work on this site.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button primary href={`mailto:${SITE.email}`} data-track="footer-email"><Icon name="mail" className="size-[18px]" />{SITE.email}</Button>
            <a className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink hover:text-accent" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<Icon name="external" className="size-4" /><span className="sr-only"> (opens in a new tab)</span></a>
            <a className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink hover:text-accent" href={SITE.github} target="_blank" rel="noopener noreferrer">GitHub<Icon name="external" className="size-4" /><span className="sr-only"> (opens in a new tab)</span></a>
            {RESUME && <FooterResume />}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-caption text-lead">{SITE.name}, {SITE.location}</p>
              <BuildStamp />
              {SITE.goatcounter && <p className="text-caption text-lead">Visits are counted with GoatCounter: no cookies, nothing personal.</p>}
            </div>
            <div className="flex items-center gap-3">
              <button type="button" data-xray-toggle aria-pressed="false" title="Toggle layout X-Ray overlay (Shift+X)" className="t-label inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-mono text-lead hover:text-accent">Inspect</button>
              <a href="#main" className="t-label inline-flex min-h-10 items-center text-lead hover:text-accent">Back to top</a>
              <MotionToggle />
            </div>
          </div>
        </div>
      </Wrap>
    </footer>
  );
}

export function Layout({ active, children }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">Skip to content</a>
      <Backdrop page={active} />
      <Header active={active} />
      {/* On a section's own page, links and cards take that section's color. */}
      <main id="main" style={SECTION_TONE[active] ? tone(SECTION_TONE[active]) : undefined}>{children}</main>
      <Footer full={active === 'home' || active === 'about'} />
    </>
  );
}

export { Wrap };
