import { Layout } from '../components/Layout.jsx';
import { SelectedWork } from '../components/home/Sections.jsx';
import { Island, PageHead, Section, TextLink, Wrap, enDash, useHref } from '../components/ui.jsx';
import CareerRun from '../islands/CareerRun.jsx';

// The Work page: editorial masthead, full-bleed elevated CareerRun stage,
// and full-metric industry work summaries linking to dedicated overviews.
export default function Work() {
  const href = useHref();
  return (
    <Layout active="work">
      <Wrap>
        <PageHead
          eyebrow={<><span className="text-accent">01 / WORK</span> · 2017 - 2027 · Industry &amp; Systems</>}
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

      {/* Full-bleed elevated stage for the interactive career timeline */}
      <section id="career" aria-labelledby="career-title" className="scroll-mt-[100px] border-y border-rule bg-well py-10 md:py-14">
        <Wrap>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 id="career-title" className="font-display text-h4 font-semibold leading-tight tracking-[-0.02em] text-ink">Career</h2>
              <p className="mt-1 text-caption leading-snug text-lead">{enDash('2017 - 2027')}</p>
            </div>
            <span className="font-mono text-caption text-lead">Interactive stage · click any role to inspect</span>
          </div>
          <Island name="CareerRun" component={CareerRun} />
        </Wrap>
      </section>

      <Wrap>
        <Section id="case-studies" wide label="Selected work" note="Resume-level overviews of two industry systems" className="scroll-mt-[100px] border-t-0">
          <SelectedWork trackPrefix="case" />
        </Section>
      </Wrap>
    </Layout>
  );
}
