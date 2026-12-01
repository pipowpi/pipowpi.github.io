import { CAREER, ERAS, PYTORCH_CI, XPRESSO } from '../data/work.js';
import { Layout } from '../components/Layout.jsx';
import { Flow } from '../components/Flow.jsx';
import { Diagram } from '../components/Diagram.jsx';
import { isLive } from '../data/posts.js';
import { Chip, Collapsible, Glance, Icon, Mark, PageHead, Section, Sheet, Tag, TextLink, Wrap, cn, enDash, tone, useHref } from '../components/ui.jsx';

// Each era has its own stage color (the same as on the home page); the current one is dashed amber.
// Inside a case study the accent becomes that era's color (NVIDIA lime, Abzooba coral).
const ERA_TONE = ['bg-pink', 'bg-teal', 'bg-coral', 'bg-lime', 'dash-run'];
const ERA_TEXT = ['text-pink', 'text-teal', 'text-coral', 'text-lime', 'text-accent'];

// The career chart: each role is a colored bar on a 2017 to 2027 axis, newest on top, so the
// promotions read as a staircase climbing to the right. A marker on each step says how the move
// happened (promoted, new company, pivot to the MS). The MS bar is striped (in progress), the next
// role is an open dashed slot. The list underneath is a plain <ol>
// with each role's full text for screen readers; the bars and labels are its visual layout.
const AXIS_FROM = 2017;
const MONTHS = (2027 - AXIS_FROM + 1) * 12;
const month = (s) => { const [y, m] = s.split('-').map(Number); return (y - AXIS_FROM) * 12 + (m - 1); };
const at = (n) => `${(n / MONTHS) * 100}%`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const label = (s) => { const [y, m] = s.split('-').map(Number); return `${MON[m - 1]} ${y}`; };
const STEP = {
  promoted: { icon: 'up', text: 'Promoted' },
  switch: { icon: 'convert', text: 'New company, role and team' },
  pivot: { icon: 'book', text: 'Pivot to an MS' },
};
const ROW = 58;

function CareerChart() {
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
              const when = r.when || `${label(r.from)} - ${label(r.to)}`;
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
        Four roles at Abzooba with three promotions, then a new company, role and team at NVIDIA, then the MS. Click a bar to read about that part.
      </figcaption>
    </figure>
  );
}

function Timeline() {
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

function CaseHead({ icon, c }) {
  return (
    <div className="flex items-start gap-4">
      <Mark name={icon} size="lg" />
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-h3 font-semibold leading-tight md:text-h2">{c.title}</h3>
        <p className="t-meta mt-2 text-lead"><span className="font-semibold text-ink">{c.org}</span>, {c.role}, {enDash(c.dates)}</p>
      </div>
    </div>
  );
}

function PytorchCase() {
  const href = useHref();
  const c = PYTORCH_CI;
  return (
    <Sheet as="article" id={c.id} style={tone('lime')} className="tint-soft border-t-[3px] border-t-accent p-5 md:p-6">
      <CaseHead icon="gpu" c={c} />
      <Glance className="mt-6" items={c.glance} />
      <figure className="mt-7 rounded-md border border-rule bg-paper p-4 md:p-6">
        {/* Below 520px the labels would be too small to read, so the diagram keeps its size and scrolls sideways. */}
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0" tabIndex={0} role="region" aria-label="Job flow diagram (scrolls sideways on small screens)">
          <Diagram name="jobquery" tone="lime" className="mx-auto aspect-[470/240] w-full min-w-[500px] max-w-[640px]" />
        </div>
        <figcaption className="mt-3 text-caption text-lead"><span className="t-label mb-1 block text-accent md:hidden" aria-hidden="true">Swipe to see the whole flow →</span>An RTX test run: GitHub asks for it, the job waits in the job query service, a runner inside the cluster pulls it, and a fresh Windows VM with an RTX GPU runs it.</figcaption>
      </figure>
      <div className="mt-6 flex items-start gap-3.5 rounded-md border border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-wash p-4 md:p-5">
        <Mark name="server" size="sm" />
        <div className="min-w-0">
          <p className="text-large font-semibold text-ink">{c.keyPiece.title}</p>
          <p className="mt-1 max-w-[72ch] text-body leading-relaxed text-lead">{c.keyPiece.text}</p>
        </div>
      </div>
      <Collapsible label="how it came together">
      <h4 className="mt-9 font-display text-title font-semibold">How it came together</h4>
      <ol className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-3">
        {c.phases.map(([t, s], i) => (
          <li key={t} className="flex gap-3">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-accent t-chip font-semibold text-accent">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{t}</p>
              <p className="text-small leading-snug text-lead">{s}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex items-start gap-3.5 border-t border-rule pt-5">
        <Mark name="gauge" size="sm" />
        <div className="min-w-0">
          <p className="text-body font-semibold text-ink">{c.also.title}</p>
          <p className="mt-0.5 text-small text-lead">{c.also.text}</p>
        </div>
      </div>
      {c.reading.some(([, to]) => isLive(to)) && (
        <>
          <p className="t-label mt-6 text-lead">Related writing</p>
          <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
            {c.reading.filter(([, to]) => isLive(to)).map(([label, to]) => <li key={to}><TextLink href={href(to)}>{label}</TextLink></li>)}
          </ul>
        </>
      )}
      </Collapsible>
    </Sheet>
  );
}

function XpressoCase() {
  const c = XPRESSO;
  return (
    <Sheet as="article" style={tone('coral')} id={c.id} className="tint-soft border-t-[3px] border-t-accent p-5 md:p-6">
      <CaseHead icon="layers" c={c} />
      <Glance className="mt-6" items={c.glance} />
      <Flow className="mt-7" nodes={c.flow} label="Xpresso.ai platform lifecycle" />
      <p className="mt-3 text-small text-lead">{c.flowNote}</p>
      <h4 className="mt-9 font-display text-title font-semibold">Results</h4>
      <dl className="mt-3 grid grid-cols-2 gap-x-5 md:gap-x-8 lg:grid-cols-3">
        {c.stats.map((s) => (
          <div key={s.label} className="flex flex-col border-t border-rule py-4">
            <dd className="order-1 t-stat text-ink">{s.value}<span className="ml-0.5 text-h4 text-lead">{s.suffix}</span></dd>
            <dt className="order-2 mt-2 text-body font-semibold text-ink">{s.label}</dt>
            <dd className="order-3 mt-0.5 text-small leading-snug text-lead">{s.ctx}</dd>
          </div>
        ))}
      </dl>
      <Collapsible label="what I built">
      <h4 className="mt-8 font-display text-title font-semibold">What I built</h4>
      <ul className="mt-3 grid grid-cols-1 gap-x-8 md:grid-cols-2 lg:grid-cols-3">
        {c.highlights.map((h) => (
          <li key={h.title} className="flex items-start gap-3 border-t border-rule py-4">
            <Mark name={h.icon} size="sm" />
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink">{h.title}</p>
              <p className="mt-0.5 text-small leading-snug text-lead">{h.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="t-label mt-6 text-lead">Also</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {c.also.map((a) => <li key={a}><Tag>{a}</Tag></li>)}
      </ul>
      </Collapsible>
    </Sheet>
  );
}

export default function Work() {
  const href = useHref();
  return (
    <Layout active="work">
      <Wrap>
        <PageHead title="8 years in software">
          I started out on product work and spent the next six years on platforms. At Abzooba that meant DataOps and reliability, and later leading an MLOps platform. At NVIDIA it meant building RTX CI for PyTorch on Windows.
          My course and personal projects are on the <TextLink href={href('projects/')}>Projects</TextLink> page.
        </PageHead>
        <nav aria-label="On this page" data-spy className="sticky top-[65px] z-20 -mx-5 border-y border-rule bg-[var(--header)] px-5 backdrop-blur-md md:-mx-8 md:px-8">
          <ul className="-ml-3 flex overflow-x-auto">
            {[['career', 'Career'], ['stages', 'Stages'], ['nvidia', 'NVIDIA case study'], ['abzooba', 'Abzooba case study']].map(([id, label]) => (
              <li key={id}><a href={`#${id}`} className="relative inline-flex min-h-11 items-center whitespace-nowrap px-3 text-small font-medium text-lead hover:text-accent aria-[current]:text-ink aria-[current]:after:absolute aria-[current]:after:inset-x-3 aria-[current]:after:bottom-0 aria-[current]:after:h-[2px] aria-[current]:after:bg-accent">{label}</a></li>
            ))}
          </ul>
        </nav>
        <Section id="career" wide label="Career" note={enDash('2017 - 2027')}><CareerChart /></Section>
        <Section id="stages" wide label="Stages" note="What each part was about"><Timeline /></Section>
        <Section id="nvidia" label="NVIDIA" note="Case study"><PytorchCase /></Section>
        <Section id="abzooba" label="Abzooba" note="Case study"><XpressoCase /></Section>
      </Wrap>
    </Layout>
  );
}
