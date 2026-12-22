import { BIO, EDUCATION, FACTS, PRINCIPLES, TOOLBOX } from '../data/about.js';
import { Layout } from '../components/Layout.jsx';
import { BrandIcon } from '../components/BrandIcons.jsx';
import { Icon, PiMark, Section, Stat, Wrap, cn, tone, useHref } from '../components/ui.jsx';

const DOMAIN_PROOF = {
  agents: ['LectureScribe & Stump-the-LLM', 'projects/#lecture-scribe'],
  ml: ['SMIRK-GNM & ShowMe-Bench', 'projects/#head-reconstruction'],
  mlops: ['Xpresso.ai MLOps platform', 'work/xpresso/'],
  sandbox: ['GPU CI on Kubernetes', 'work/rtx-ci/'],
  cicd: ['GPU CI & Xpresso.ai', 'work/rtx-ci/'],
  iac: ['Multi-cloud & bare-metal', 'work/xpresso/'],
  sys: ['RV64IMA CPU & Xpresso.ai', 'projects/#riscv'],
  sec: ['GPU CI security review', 'work/rtx-ci/'],
};

const FOCUS_LENSES = [
  { id: 'all', label: 'All areas', domains: [] },
  { id: 'gpu-infra', label: 'GPU Infrastructure', domains: ['sandbox', 'cicd', 'iac', 'sec'] },
  { id: 'ml-systems', label: 'ML Systems', domains: ['mlops', 'sys', 'cicd', 'iac'] },
  { id: 'multimodal', label: 'Multimodal AI', domains: ['ml', 'agents', 'sys'] },
  { id: 'agents', label: 'Agent Harnesses', domains: ['agents', 'mlops', 'sys', 'sec'] },
];

const INSPIRATION = [
  {
    key: 'capeta',
    tone: 'coral',
    title: 'Capeta',
    meta: 'Masahito Soda · 2005 · Motorsport',
    href: 'https://www.animenewsnetwork.com/encyclopedia/anime.php?id=6138',
    site: 'Anime News Network',
    img: 'assets/img/capeta.webp',
    alt: 'Stylized screenprint poster of Capeta leaping mid-air above a Formula race car',
    takeaway: 'Starts with a bent scrap-metal kart and grinds all the way up the racing ladder. No shortcuts, just learning the machine inside out.',
  },
  {
    key: 'haikyu',
    tone: 'accent',
    title: 'Haikyu!!',
    meta: 'Haruichi Furudate · 2014 · Volleyball',
    href: 'https://en.wikipedia.org/wiki/Haikyu!!',
    site: 'Wikipedia',
    img: 'assets/img/haikyu.webp',
    alt: 'Stylized screenprint poster of a volleyball player leaping mid-spike over the net',
    takeaway: 'Watching Hinata turn raw curiosity and relentless practice into real craft, and seeing how every role on a team lifts the others.',
  },
];

export default function About() {
  const href = useHref();
  return (
    <Layout active="about">
      <Wrap>
        <header className="grid grid-cols-1 gap-7 pt-8 pb-7 md:pt-10 md:pb-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,280px)] lg:items-center lg:gap-10">
          <div className="flex flex-col">
            <p className="t-kicker inline-flex items-center gap-2 text-lead">
              <PiMark className="size-4 text-accent" />
              <span><span className="text-accent">03 / About</span> · Software &amp; Systems Engineer</span>
            </p>
            <h1 className="mt-2 font-display text-h2 font-semibold leading-[1.1] tracking-[-0.028em] md:text-h1">
              Hi, I’m <em className="font-script italic font-normal tracking-[-0.01em] text-accent">Gopi.</em>
            </h1>
            <div className="mt-3 max-w-[60ch] text-body leading-relaxed text-lead">
              {BIO.map((para, i) => <p key={i} className={cn(i > 0 && 'mt-3')}>{para}</p>)}
            </div>

            <dl id="numbers" className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-rule py-5 sm:grid-cols-4">
              {FACTS.map((f) => <Stat key={f.label} value={f.n} label={f.label} tone={f.tone} size="metric" />)}
            </dl>

            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Education">
              {EDUCATION.map((ed) => (
                <li key={ed.title} className="border-l-2 border-rule pl-3.5">
                  <p className="font-mono text-caption text-accent">{ed.date}</p>
                  <p className="mt-0.5 text-small font-semibold text-ink">{ed.title}</p>
                  <p className="text-caption text-lead">{ed.place}</p>
                </li>
              ))}
            </ul>
          </div>

          <figure className="overflow-hidden rounded-md border border-rule bg-sheet/60 p-3.5 lg:ml-auto lg:w-full">
            <div className="overflow-hidden rounded-md border border-rule/70">
              {['dark', 'light'].map((t) => (
                <img key={t} src={href(`assets/img/gopi-${t}-640.webp`)}
                  srcSet={`${href(`assets/img/gopi-${t}-320.webp`)} 320w, ${href(`assets/img/gopi-${t}-640.webp`)} 640w`}
                  sizes="(min-width: 1024px) 280px, 220px" width="640" height="800" fetchPriority="high" decoding="async"
                  alt="Illustration of Gopi in glasses and a black hoodie, in front of an amber circle"
                  className={cn('h-auto w-full object-cover', t === 'dark' ? 'hidden dark:block' : 'hidden light:block')} />
              ))}
            </div>
            <figcaption className="mt-3 flex flex-col gap-0.5 font-mono text-caption text-lead">
              <span className="font-medium text-ink">MS CS ’27 · Stony Brook</span>
              <span>IIT KGP → Abzooba → NVIDIA → SBU</span>
            </figcaption>
          </figure>
        </header>

        <Section id="principles" wide label="How I work" note="Habits from 8+ years in production">
          <ol className="grid grid-cols-1 gap-x-10 gap-y-7 border-t border-rule pt-6 md:grid-cols-2">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="flex flex-col gap-2 border-b border-rule pb-6">
                <p className="font-mono text-caption text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="font-sans text-title font-semibold leading-snug tracking-[-0.015em] text-ink">{p.title}</h3>
                <p className="max-w-[54ch] text-small leading-relaxed text-lead">{p.text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="toolbox" wide label="Technical stack" note="Filter by focus area or trace any domain to shipped work">
          <div data-stack-scope>
            <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter technical stack by focus area">
              {FOCUS_LENSES.map((lens, i) => (
                <button
                  key={lens.id}
                  type="button"
                  data-stack-lens={lens.id}
                  data-lens-domains={lens.domains.join(',')}
                  aria-pressed={i === 0 ? 'true' : 'false'}
                  className="stack-lens-btn"
                >
                  {lens.label}
                </button>
              ))}
            </div>

            <ul className="grid grid-cols-1 gap-x-10 gap-y-8 border-t border-rule pt-6 md:grid-cols-2">
              {TOOLBOX.map((g) => {
                const proof = DOMAIN_PROOF[g.id];
                return (
                  <li
                    key={g.id}
                    data-stack-domain={g.id}
                    style={tone(g.tone)}
                    className="stack-domain flex flex-col justify-between gap-4 border-b border-rule pb-7"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-sans text-title font-semibold leading-snug tracking-[-0.015em] text-ink">
                          <span className="mr-2 font-mono text-caption font-medium text-accent">{g.num}</span>
                          {g.k}
                        </h3>
                        {proof && (
                          <a
                            href={href(proof[1])}
                            className="inline-flex min-h-10 items-center gap-1 font-mono text-caption text-lead underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                          >
                            <span>{proof[0]}</span>
                            <span aria-hidden="true">→</span>
                          </a>
                        )}
                      </div>
                      <p className="mt-2 max-w-[54ch] text-small leading-relaxed text-lead">{g.summary}</p>
                    </div>

                    <ul className="flex flex-wrap gap-1.5" aria-label={`${g.k} toolset`}>
                      {g.tools.map((t) => (
                        <li key={t.name}>
                          <span
                            translate="no"
                            className="inline-flex items-center gap-1.5 rounded border border-rule bg-sheet/75 px-2.5 py-1 font-mono text-caption text-ink"
                          >
                            <BrandIcon name={t.icon} className="size-3.5 shrink-0 text-accent" />
                            <span>{t.name}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </div>
        </Section>
      </Wrap>

      {/* Full-bleed coral scene finale for the personal inspiration section, flush with footer */}
      <section id="inspiration" aria-labelledby="inspiration-title" data-hue="coral" className="scene -mb-6 border-t border-rule py-12 md:py-16">
        <Wrap>
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="inspiration-title" className="font-display text-h4 font-semibold leading-tight tracking-[-0.02em] text-ink">What inspires me</h2>
              <p className="mt-1.5 text-caption leading-snug text-lead">Stories I come back to</p>
            </div>
            <span lang="ja" aria-hidden="true" className="inari-wm-aside hidden select-none font-display font-normal sm:flex">
              {['思', 'い', '出', 'な', 'ん', 'か', 'い', 'ら', 'ん'].map((ch, idx) => (
                <span key={idx}>{ch}</span>
              ))}
            </span>
          </div>

          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {INSPIRATION.map((m) => (
              <li key={m.key} className="border-t border-rule pt-4 first:border-t-0 first:pt-0 md:border-t-0 md:pt-0">
                <a
                  href={m.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="scene-panel group grid h-full grid-cols-[92px_minmax(0,1fr)] gap-3.5 overflow-hidden rounded-lg transition-colors duration-(--duration-fast) hover:border-accent sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4"
                >
                  <div className="relative overflow-hidden border-r border-rule bg-paper">
                    <img
                      src={href(m.img)}
                      width="300"
                      height="400"
                      loading="lazy"
                      decoding="async"
                      alt={m.alt}
                      className="h-full w-full object-cover transition-transform duration-(--duration-base) ease-[var(--ease-out)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-3 sm:p-4 md:p-5">
                    <div>
                      <p className="t-kicker scene-kicker">{m.meta}</p>
                      <h3 className="mt-1 font-script italic text-h3 font-normal leading-tight tracking-[-0.01em] text-ink group-hover:text-accent sm:mt-1.5 sm:text-h2">
                        {m.title}
                      </h3>
                      <p className="mt-2 text-small leading-relaxed text-lead sm:mt-2.5">{m.takeaway}</p>
                    </div>
                    <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-caption font-medium text-ink group-hover:text-accent sm:mt-4">
                      <span>{m.site}</span>
                      <Icon name="external" className="size-3.5" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </Wrap>
      </section>
    </Layout>
  );
}
