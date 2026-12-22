import { PYTORCH_CI, XPRESSO } from '../data/work.js';
import { Layout } from '../components/Layout.jsx';
import { Icon, Tag, Wrap, enDash, useHref } from '../components/ui.jsx';

// Concise, resume-level engineering overviews for industry work.
// Color-matched full-bleed masthead bands carry each role's hue straight from Home's 3D terrain.
const CASES = {
  'rtx-ci': {
    index: '01.1',
    hue: 'lime',
    data: PYTORCH_CI,
    summary: 'PyTorch had no CI that tested its Windows builds on GPUs. I designed and built one: Windows VMs with dedicated GPUs, created on demand on Kubernetes and fed by a pull-based job service. I also built PyTorch CI support for NVIDIA DGX Spark.',
    outcomes: [
      { value: '0 → 1', label: 'GPU CI for PyTorch on Windows', ctx: 'Designed and built from scratch' },
      { value: 'Pull-based', label: 'Job delivery', ctx: 'Chosen over GitHub’s Actions Runner Controller' },
      { value: 'DGX Spark', label: 'PyTorch CI support', ctx: 'On NVIDIA’s desktop AI system' },
    ],
    next: { slug: 'xpresso', org: XPRESSO.org, title: XPRESSO.title },
  },
  xpresso: {
    index: '01.2',
    hue: 'teal',
    data: XPRESSO,
    summary: 'Grew from software engineer to core architect and technical lead on Xpresso.ai, an end-to-end MLOps platform covering data versioning, experiment tracking, model serving and multi-tenant Kubernetes deployment.',
    outcomes: XPRESSO.stats,
    next: { slug: 'rtx-ci', org: PYTORCH_CI.org, title: PYTORCH_CI.title },
  },
};

export default function CaseStudy({ slug }) {
  const href = useHref();
  const entry = CASES[slug] || CASES['rtx-ci'];
  const c = entry.data;

  return (
    <Layout active="work">
      <div className="read-progress" aria-hidden="true" />
      <article>
        {/* Full-bleed color-matched masthead band */}
        <header data-hue={entry.hue} className="scene border-b border-rule pt-8 pb-10 md:pt-10 md:pb-14">
          <Wrap className="max-w-[920px]">
            <nav aria-label="Breadcrumb">
              <a href={href('work/')} className="t-label inline-flex min-h-10 items-center gap-1.5 text-lead transition-colors hover:text-accent">
                <span aria-hidden="true">←</span> Back to Work
              </a>
            </nav>

            <p className="mt-5 font-mono text-caption text-lead">
              <span className="scene-kicker font-medium">{entry.index} / {c.org.toUpperCase()}</span> · {enDash(c.dates)} · {c.role}
            </p>
            <h1 className="mt-2.5 font-display text-h2 font-normal leading-[1.1] tracking-tight text-ink md:text-h1">
              {c.title}
            </h1>
            <p className="mt-4 max-w-[66ch] text-large leading-relaxed text-lead">{entry.summary}</p>

            <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-rule pt-6 sm:grid-cols-3 sm:gap-8">
              {entry.outcomes.map((s) => (
                <div key={s.label} className="border-l border-rule pl-4 first:border-l-0 first:pl-0">
                  <dd className="t-metric text-ink">
                    {s.value}
                    {s.suffix && <span className="ml-0.5 text-small text-lead">{s.suffix}</span>}
                  </dd>
                  <dt className="mt-1.5 text-caption font-medium leading-snug text-ink">{s.label}</dt>
                  {s.ctx && <dd className="mt-0.5 text-caption leading-snug text-lead">{s.ctx}</dd>}
                </div>
              ))}
            </dl>
          </Wrap>
        </header>

        {/* Key Contributions on calm --paper */}
        <Wrap className="max-w-[920px]">
          <section aria-labelledby="details-title" className="py-10 md:py-14">
            <div className="mb-8">
              <h2 id="details-title" className="font-display text-h3 font-normal text-ink">Key contributions</h2>
              <p className="mt-1.5 text-small text-lead">Core systems responsibilities and public open-source technologies shipped in production.</p>
            </div>
            <ul className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
              {c.highlights.map((h) => (
                <li key={h.title} className="border-t border-rule/70 pt-5">
                  <p className="text-body font-semibold text-ink">{h.title}</p>
                  <p className="mt-2 text-small leading-relaxed text-lead">{h.text}</p>
                </li>
              ))}
            </ul>
            {Array.isArray(c.also) && c.also.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-rule pt-7">
                <span className="t-label mr-1 text-lead">Scope &amp; stack:</span>
                <ul className="flex flex-wrap gap-2">
                  {c.also.map((a) => <li key={a}><Tag>{a}</Tag></li>)}
                </ul>
              </div>
            )}
          </section>

          {/* Next Overview Footer */}
          <nav aria-label="More work" className="flex flex-wrap items-center justify-between gap-4 border-t border-rule py-10 md:py-12">
            <a href={href('work/')} className="t-label inline-flex min-h-10 items-center gap-1.5 text-lead transition-colors hover:text-accent">
              <span aria-hidden="true">←</span> All work &amp; career
            </a>
            <a href={href(`work/${entry.next.slug}/`)} className="group inline-flex min-h-11 items-center gap-3 text-right">
              <span>
                <span className="block font-mono text-caption text-lead">Next overview · {entry.next.org}</span>
                <span className="mt-0.5 block font-display text-title font-normal text-ink group-hover:text-accent">{entry.next.title}</span>
              </span>
              <Icon name="arrow" className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
            </a>
          </nav>
        </Wrap>
      </article>
    </Layout>
  );
}
