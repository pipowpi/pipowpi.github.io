import { Layout } from '../components/Layout.jsx';
import { Island, Section, Wrap } from '../components/ui.jsx';
import { Hero, NowCard } from '../components/home/Hero.jsx';
import { Focus, Highlights, Lately, SelectedWork } from '../components/home/Sections.jsx';
import CareerRun from '../islands/CareerRun.jsx';

// Proof first (highlights, case studies, what I do), then the story (career), then the current
// phase and what's new.
export default function Home() {
  return (
    <Layout active="home">
      <Hero />
      <Wrap>
        <Section id="highlights" label="Highlights"><Highlights /></Section>
        <Section id="selected" label="Selected work" note="2 case studies"><SelectedWork /></Section>
        <Section id="focus" label="What I do"><Focus /></Section>
        <Section id="so-far" wide label="Career" note="2017 to now">
          <Island name="CareerRun" component={CareerRun} />
        </Section>
        <section id="now" className="border-t border-rule py-8 lg:py-10"><NowCard /></section>
        <Section id="lately" label="Writing and projects"><Lately /></Section>
      </Wrap>
    </Layout>
  );
}
