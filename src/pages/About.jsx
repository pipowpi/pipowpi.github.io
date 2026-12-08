import { BIO, PRINCIPLES, NOW, TOOLBOX, EDUCATION, FACTS } from '../data/about.js';
import { Layout } from '../components/Layout.jsx';
import { Island, Mark, PageHead, Section, Stat, Tag, TextLink, Wrap, cn, tone, useHref } from '../components/ui.jsx';
import { topicTone } from '../data/site.js';
import CareerRun from '../islands/CareerRun.jsx';

export default function About() {
  const href = useHref();
  return (
    <Layout active="about">
      <Wrap>
        <PageHead title="Hi, I’m Gopi." art={(
          <>
            {/* One portrait per theme, same drawing. Both are lazy, so a browser only downloads the one
                that is shown. Colors: halo #F2B640; background #E8E5E0 light, #26282D dark
                (scripts/recolor-portrait.py). */}
            {['dark', 'light'].map((t) => (
              <img key={t} src={href(`assets/img/gopi-${t}-640.webp`)}
                srcSet={`${href(`assets/img/gopi-${t}-320.webp`)} 320w, ${href(`assets/img/gopi-${t}-640.webp`)} 640w`}
                sizes="(min-width: 1024px) 320px, 200px" width="640" height="800" loading="lazy" decoding="async"
                alt="Illustration of Gopi in glasses and a black hoodie, in front of an amber circle"
                className={cn('h-auto w-[200px] rounded-lg border border-rule lg:ml-auto lg:w-full', t === 'dark' ? 'hidden dark:block' : 'hidden light:block')} />
            ))}
          </>
        )}>
          {BIO.map((para, i) => <p key={i} className={cn(i > 0 && 'mt-4')}>{para}</p>)}
        </PageHead>

        <Section id="numbers" label="In numbers">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4">
            {FACTS.map((f) => <Stat key={f.label} value={f.n} label={f.label} tone={f.tone} size="stat" />)}
          </dl>
        </Section>

        <Section id="journey" wide label="Career" note="2017 to now">
          <Island name="CareerRun" component={CareerRun} />
        </Section>

        <Section id="how" label="How I work" note="The habits behind the work">
          <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="border-t border-rule py-5">
                <h3 className="font-display text-title font-semibold leading-snug">{p.title}</h3>
                <p className="mt-1.5 text-body leading-relaxed text-lead">{p.text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="now" label="Right now">
          <dl className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
            {NOW.map((n) => (
              <div key={n.k} style={tone(n.tone)} className="flex gap-3.5 border-t border-rule py-4">
                <Mark name={n.icon} size="sm" />
                <div className="min-w-0">
                  <dt className="t-label text-lead">{n.k}</dt>
                  <dd className="text-body leading-snug text-ink">
                    {n.v}
                    {n.link && <span className="mt-1 block"><TextLink href={href(n.link[1])}>{n.link[0]}</TextLink></span>}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="toolbox" label="Toolbox">
          <dl className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
            {TOOLBOX.map((g) => (
              <div key={g.k} style={tone(topicTone(g.k))} className="border-t border-rule py-4">
                <dt className="flex items-center gap-2 text-body font-semibold text-ink"><i aria-hidden="true" className="inline-block size-2.5 rounded-sm bg-accent" />{g.k}</dt>
                <dd className="mt-3"><ul className="flex flex-wrap gap-1.5">{g.items.map((t) => <li key={t}><Tag>{t}</Tag></li>)}</ul></dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="education" label="Education">
          <ol className="relative pl-7 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-rule-strong">
            {EDUCATION.map((e, i) => (
              <li key={e.title} className="relative pb-7 last:pb-0">
                <span aria-hidden="true" className={cn('absolute top-1.5 -left-7 size-4 rounded-full border-2',
                  i === 0 ? 'border-accent bg-accent' : 'border-pink bg-pink')} />
                <p className="font-display text-h4 font-semibold leading-snug text-ink">{e.title}</p>
                <p className="text-body text-ink">{e.place}<span className="t-meta text-lead"> · {e.date}</span></p>
                {e.note && <p className="mt-1 text-small text-lead">{e.note}</p>}
              </li>
            ))}
          </ol>
        </Section>

        <Section id="off-the-clock" label="Off the clock" note="Beyond the stack">
          <div className="term-window max-w-[68ch]">
            <div className="term-bar">
              <span className="term-dots" aria-hidden="true"><i /><i /><i /></span>
              <span>gopi@pipowpi: ~/.gopi</span>
              <span>cat</span>
            </div>
            <div className="py-3 pr-2 font-mono text-small leading-relaxed md:py-4">
              <p className="text-[var(--term-dim)]"><span className="font-semibold text-[var(--term-run)]">$</span> cat ~/.gopi/off-the-clock</p>
              <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-y-2.5">
                <dt className="text-pass">music</dt>
                <dd className="text-[var(--term-ink)]">Headphones on while coding or on a long walk (usually where tricky architecture bugs untangle).</dd>
                <dt className="text-pass">recharge</dt>
                <dd className="text-[var(--term-ink)]">Quiet beaches and long walks by the water.</dd>
                <dt className="text-pass">favorites</dt>
                <dd className="text-[var(--term-ink)]">Capeta and Haikyu!!: grinding from bare metal and building systems where the whole team scores.</dd>
              </dl>
            </div>
          </div>
        </Section>
      </Wrap>
    </Layout>
  );
}
