import { Layout } from '../components/Layout.jsx';
import { Section, TextLink, Wrap, useHref } from '../components/ui.jsx';
import { Hero } from '../components/home/Hero.jsx';
import { NowProjects, SelectedWork } from '../components/home/Sections.jsx';

// Front cover: full-bleed 3D career terrain, compact work teaser, and full-bleed project scenes.
export default function Home() {
  const href = useHref();
  return (
    <Layout active="home">
      <Hero />
      <Wrap>
        <Section
          id="selected"
          wide
          label="Selected work"
          note="Two systems built in industry"
          aside={<TextLink href={href('work/')}>Full career &amp; metrics</TextLink>}
        >
          <SelectedWork compact />
        </Section>
      </Wrap>
      <section id="now" aria-labelledby="now-title" className="border-t border-rule pt-10 pb-16 md:pt-14 md:pb-24">
        <Wrap className="flex flex-wrap items-end justify-between gap-4 pb-8 md:pb-10">
          <div>
            <h2 id="now-title" className="font-display text-h4 font-semibold leading-tight tracking-[-0.02em] text-ink">Selected projects</h2>
            <p className="mt-1.5 text-caption leading-snug text-lead">Fall 2026, Stony Brook University</p>
          </div>
          <TextLink href={href('projects/')}>All projects</TextLink>
        </Wrap>
        <NowProjects />
      </section>
    </Layout>
  );
}
