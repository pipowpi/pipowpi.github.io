import { Layout } from '../components/Layout.jsx';
import { CareerChart } from '../components/work/CareerChart.jsx';
import { Stages } from '../components/work/Stages.jsx';
import { PytorchCase, XpressoCase } from '../components/work/Cases.jsx';
import { PageHead, Section, TextLink, Wrap, enDash, useHref } from '../components/ui.jsx';

// The Work page: a career chart, the stages behind it, then the two case studies.
export default function Work() {
  const href = useHref();
  return (
    <Layout active="work">
      <Wrap>
        <PageHead title="Eight years in software">
          I spent my first years in software on product work and the six years after that on platforms. At Abzooba, that meant DataOps, production reliability and, later, leading the architecture of an MLOps platform. At NVIDIA, it meant designing and building RTX CI for PyTorch on Windows.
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
        <Section id="stages" wide label="Stages" note="What each part was about"><Stages /></Section>
        <Section id="nvidia" label="NVIDIA" note="Case study"><PytorchCase /></Section>
        <Section id="abzooba" label="Abzooba" note="Case study"><XpressoCase /></Section>
      </Wrap>
    </Layout>
  );
}
