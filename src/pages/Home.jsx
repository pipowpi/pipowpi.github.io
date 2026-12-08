import { Layout } from '../components/Layout.jsx';
import { Section, Wrap } from '../components/ui.jsx';
import { Hero } from '../components/home/Hero.jsx';
import { NowProjects, SelectedWork } from '../components/home/Sections.jsx';

// Each zone has one visual anchor: the 3D career terrain (hero), the case-study diagrams
// (selected work) and this semester's project diagrams (now). Contact is the footer, on every page.
export default function Home() {
  return (
    <Layout active="home">
      <Hero />
      <Wrap>
        <Section id="selected" wide label="Selected work" note="Two flagship case studies"><SelectedWork /></Section>
        <Section id="now" wide label="Now" note="Fall 2026, Stony Brook University"><NowProjects /></Section>
      </Wrap>
    </Layout>
  );
}
