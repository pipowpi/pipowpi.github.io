import { Layout } from '../components/Layout.jsx';
import { PytorchCase, XpressoCase } from '../components/work/Cases.jsx';
import { ActionIcon, Island, Section, TextLink, Wrap, enDash, useHref } from '../components/ui.jsx';
import CareerRun from '../islands/CareerRun.jsx';

// The Work page: typographic masthead, unified interactive career walkthrough + stage inspector,
// then the two flagship case studies.
export default function Work() {
  const href = useHref();
  return (
    <Layout active="work">
      <Wrap>
        <header className="grid grid-cols-1 gap-6 pt-7 pb-6 md:pt-9 md:pb-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="flex items-start gap-3.5">
            <ActionIcon kind="work" className="mt-0.5 size-10 md:size-11" />
            <div>
              <p className="font-mono text-caption font-semibold tracking-wider text-accent uppercase">2017 - 2027 · Industry &amp; Systems</p>
              <h1 className="mt-1.5 max-w-[24ch] font-display text-h2 font-semibold leading-[1.1] tracking-tight text-ink md:text-h1">
                From product code to <em className="font-medium text-accent not-italic md:italic">GPU infrastructure.</em>
              </h1>
            </div>
          </div>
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
        </header>
      </Wrap>
      <nav aria-label="On this page" data-spy className="sticky top-[64px] z-20 border-y border-rule/70 bg-transparent transition-[background-color,border-color] duration-(--duration-fast)">
        <Wrap>
          <ul className="-ml-3 flex overflow-x-auto">
            {[['career', 'Career'], ['nvidia', 'Nvidia case study'], ['abzooba', 'Abzooba case study']].map(([id, label]) => (
              <li key={id}><a href={`#${id}`} className="relative inline-flex min-h-11 items-center whitespace-nowrap px-3 text-small font-medium text-lead transition-colors duration-(--duration-fast) hover:text-accent aria-[current]:text-ink aria-[current]:after:absolute aria-[current]:after:inset-x-3 aria-[current]:after:bottom-0 aria-[current]:after:h-[2px] aria-[current]:after:bg-accent">{label}</a></li>
            ))}
          </ul>
        </Wrap>
      </nav>
      <Wrap>
        <Section id="career" wide label="Career" note={enDash('2017 - 2027')} className="scroll-mt-[120px] border-t-0"><Island name="CareerRun" component={CareerRun} /></Section>
        <Section id="nvidia" wide label="Nvidia" note="Case study" className="scroll-mt-[120px]"><PytorchCase /></Section>
        <Section id="abzooba" wide label="Abzooba" note="Case study" className="scroll-mt-[120px]"><XpressoCase /></Section>
      </Wrap>
    </Layout>
  );
}
