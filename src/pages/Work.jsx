import { Layout } from '../components/Layout.jsx';
import { StaticMotif } from '../components/Diagrams.jsx';
import { Island, PageHead, Section, TextLink, Wrap, enDash, tone, useHref } from '../components/ui.jsx';
import { SelectedWork } from '../components/home/Sections.jsx';
import CareerRun from '../islands/CareerRun.jsx';
import { ROLES, STUDY, NEXT, ERA_TONE, rangeLabel } from '../data/career.js';

// Work page. Desktop keeps the full CareerRun stage and case summaries. Phones and tablets get a
// compact evidence layout: two case studies first, then the career as a promotion staircase.
const CASES = [
  {
    id: 'nvidia', slug: 'rtx-ci', hue: 'lime', motif: 'rtxoverview',
    org: 'NVIDIA', dates: 'Jan 2025 - Jun 2026', role: 'Senior System Software Engineer',
    title: 'GPU CI for PyTorch on Windows',
    problem: 'PyTorch’s Windows GPU tests ran on shared, long-lived machines that drifted between runs.',
    built: [
      'Designed and built on-demand Windows VMs, each with a dedicated GPU, on Kubernetes.',
      'Built a pull-based job service so test runners ask for work instead of being pushed it.',
      'Extended the platform from RTX machines to PyTorch CI support for DGX Spark.',
    ],
    outcomes: [['Clean', 'machine for every test run'], ['Real GPU', 'in every VM, no emulation'], ['RTX + Spark', 'one platform for both']],
  },
  {
    id: 'abzooba', slug: 'xpresso', hue: 'teal', motif: 'xpressooverview',
    org: 'Abzooba (UST)', dates: '2020 - 2024', role: 'Software Engineer to Lead Product Engineer',
    title: 'Xpresso.ai MLOps platform',
    problem: 'Teams needed one platform for data, training, serving and deployment, not a tool per step.',
    built: [
      'Built the DataOps layer: dataset versioning on Pachyderm with MinIO storage.',
      'Moved serving to FastAPI and ONNX Runtime, with an automated model conversion framework.',
      'Grew into core architect and tech lead, and mentored four engineers.',
    ],
    outcomes: [['75%', 'less inference compute'], ['6x', 'faster container builds'], ['2x', 'API throughput']],
  },
];

const STEP_NOTE = { swe: 'promoted', senior: 'promoted', lead: 'promoted', nvidia: 'switch', ms: 'pivot' };
const STAIRS = [
  ...ROLES.map((r) => ({ ...r, when: rangeLabel(r).replace(/[A-Z][a-z]{2} /g, '') })),
  { ...STUDY, when: '2026 - 2027' },
  { id: 'next', title: 'Next: a full-time role', org: 'Open to roles', when: NEXT.when, era: 'next' },
];

function PathLine() {
  const stops = [
    { org: 'Abzooba', yrs: '2017-24', hue: 'teal', to: '#m-abzooba' },
    { org: 'NVIDIA', yrs: '2025-26', hue: 'lime', to: '#m-nvidia' },
    { org: 'Stony Brook', yrs: 'Now', hue: 'accent', to: '#m-now', now: true },
  ];
  return (
    <ol className="work-path">
      {stops.map((s) => (
        <li key={s.org} style={{ '--wc': `var(--${s.hue})` }} data-now={s.now ? 'true' : undefined}>
          <a href={s.to}><span className="mp-dot" aria-hidden="true" /><span className="mp-org">{s.org}</span><span className="mp-yrs">{s.yrs}</span></a>
        </li>
      ))}
      <li className="mp-next"><span><span className="mp-dot" aria-hidden="true" /><span className="mp-org">Next</span><span className="mp-yrs">June 2027</span></span></li>
    </ol>
  );
}

function MobileWork() {
  const href = useHref();
  return (
    <>
      <div className="field-band">
        <Wrap>
          <PageHead
            eyebrow={<><span className="text-accent">Work</span> · 2017 - 2026</>}
            title={<>Eight years building the systems <em className="font-script italic font-normal tracking-[-0.01em] text-accent">ML runs on.</em></>}
            aside={<PathLine />}
            titleAs="p"
          >
            MLOps platforms, GPU CI and the infrastructure under them. Two of them in depth below.
          </PageHead>
        </Wrap>
      </div>

      <Wrap>
        <div className="flex flex-col gap-6 py-10 md:py-14">
          {CASES.map((c) => (
            <article key={c.id} id={`m-${c.id}`} style={tone(c.hue)} className="scroll-mt-[100px] grid grid-cols-1 gap-8 rounded-xl border border-rule border-l-3 border-l-accent bg-sheet p-6 md:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
              <div className="min-w-0">
                <p className="t-kicker text-lead"><span className="text-accent">{c.org}</span> · {c.dates}</p>
                <h2 className="mt-2 font-display text-h3 font-semibold leading-tight tracking-[-0.022em] text-ink">{c.title}</h2>
                <p className="mt-1 text-caption text-lead">{c.role}</p>
                <p className="mt-5 t-label text-lead">The problem</p>
                <p className="mt-1 text-body leading-relaxed text-ink">{c.problem}</p>
                <p className="mt-5 t-label text-lead">What I built</p>
                <ul className="mt-1.5 flex flex-col gap-1.5 text-body leading-relaxed text-lead">
                  {c.built.map((b) => <li key={b} className="relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:rounded-full before:bg-accent">{b}</li>)}
                </ul>
                <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-rule pt-4">
                  {c.outcomes.map(([v, l]) => (
                    <div key={l} className="min-w-0 border-l border-rule pl-3 first:border-l-0 first:pl-0">
                      <dd className="t-metric text-ink">{v}</dd>
                      <dt className="mt-1 text-caption leading-snug text-lead">{l}</dt>
                    </div>
                  ))}
                </dl>
                <p className="mt-6"><TextLink href={href(`work/${c.slug}/`)}>Read the full case study</TextLink></p>
              </div>
              <div className="hidden min-w-0 self-center md:block"><StaticMotif name={c.motif} tone={c.hue} /></div>
            </article>
          ))}
        </div>
      </Wrap>

      <section className="band-well border-y border-rule py-10 md:py-14">
        <Wrap>
          <h2 className="font-display text-h4 font-semibold tracking-[-0.02em] text-ink">Career</h2>
          <p className="mt-1 text-caption text-lead">Three promotions at Abzooba, then NVIDIA, then a pivot to models.</p>
          <ol className="stairs mt-8">
            {STAIRS.map((s, i) => (
              <li key={s.id} style={{ '--wc': s.era === 'next' ? 'var(--rule-strong)' : `var(--${ERA_TONE[s.era]})`, '--i': i }} data-kind={s.id === 'ms' ? 'pivot' : s.id === 'next' ? 'next' : 'role'}>
                {STEP_NOTE[s.id] && <span className="stair-note">{STEP_NOTE[s.id]}</span>}
                <span className="stair-when">{s.when}</span>
                <strong className="stair-title">{s.title}</strong>
                <span className="stair-org">{s.org}</span>
              </li>
            ))}
          </ol>
        </Wrap>
      </section>

      <Wrap>
        <div id="m-now" className="scroll-mt-[100px] flex flex-wrap items-baseline justify-between gap-3 py-10">
          <p className="text-body text-ink"><span className="font-mono text-caption text-accent">Now ·</span> MS in CS at Stony Brook, graduating May 2027. Vision, VLMs and agents.</p>
          <TextLink href={href('projects/')}>See current projects</TextLink>
        </div>
      </Wrap>
    </>
  );
}

function DesktopWork() {
  const href = useHref();
  return (
    <>
      <div className="field-band">
        <Wrap>
          <PageHead
            eyebrow={<><span className="text-accent">Work</span> · 2017 - 2027 · Industry &amp; Systems</>}
            title={<>From product code to <em className="font-script italic font-normal tracking-[-0.01em] text-accent">GPU infrastructure.</em></>}
            aside={(
              <div className="flex flex-col items-start gap-3 lg:items-end">
                <dl className="grid w-full grid-cols-3 gap-x-6 border-t border-rule pt-3 sm:w-auto lg:border-t-0 lg:pt-0">
                  {[
                    ['8+', 'years shipping'],
                    ['5', 'roles'],
                    ['2', 'flagship systems'],
                  ].map(([val, lbl]) => (
                    <div key={lbl} className="flex flex-col border-l border-rule pl-4 first:border-l-0 first:pl-0">
                      <dd className="t-metric text-ink">{val}</dd>
                      <dt className="mt-1 font-mono text-caption text-lead">{lbl}</dt>
                    </div>
                  ))}
                </dl>
                <p className="text-caption text-lead">Course &amp; personal builds live on <TextLink href={href('projects/')}>Projects</TextLink>.</p>
              </div>
            )}
          />
        </Wrap>
      </div>

      {/* Full-bleed elevated stage for the interactive career timeline */}
      <section id="career" aria-labelledby="career-title" className="band-well scroll-mt-[100px] border-b border-rule py-10 md:py-14">
        <Wrap>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 id="career-title" className="font-display text-h4 font-semibold leading-tight tracking-[-0.02em] text-ink">Career</h2>
              <p className="mt-1 text-caption leading-snug text-lead">{enDash('2017 - 2027')}</p>
            </div>
          </div>
          <Island name="CareerRun" component={CareerRun} />
        </Wrap>
      </section>

      <Wrap>
        <Section id="case-studies" wide label="Selected work" note="Resume-level overviews of two industry systems" className="scroll-mt-[100px] border-t-0">
          <SelectedWork trackPrefix="case" />
        </Section>
      </Wrap>
    </>
  );
}

export default function Work() {
  return (
    <Layout active="work">
      <div className="lg:hidden"><MobileWork /></div>
      <div className="hidden lg:block"><DesktopWork /></div>
    </Layout>
  );
}
