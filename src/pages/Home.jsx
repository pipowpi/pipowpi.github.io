import { Layout } from '../components/Layout.jsx';
import { Island, Section, Wrap } from '../components/ui.jsx';
import { Hero } from '../components/home/Hero.jsx';
import { Highlights, NowProjects, SelectedWork } from '../components/home/Sections.jsx';
import CareerRun from '../islands/CareerRun.jsx';

// Each zone has one visual anchor: the π chip (hero), the case-study diagrams (selected work), this
// semester's project diagrams (now) and the walking career run. Contact is the footer, on every page.
export default function Home() {
  return (
    <Layout active="home">
      <Hero />
      <Wrap>
        <Section id="highlights" label="Highlights"><Highlights /></Section>
        <Section id="selected" label="Selected work" note="Two case studies"><SelectedWork /></Section>
        <Section id="now" label="Now" note="Fall 2026, Stony Brook University"><NowProjects /></Section>
        <Section id="so-far" wide label="Career" note="2017 to now">
          <Island name="CareerRun" component={CareerRun} />
        </Section>
      </Wrap>
    </Layout>
  );
}
