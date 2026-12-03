import { STUDY, role, eraYears, eraRole, monthLabel } from './career.js';

// Home page content. The home page is about who Gopi is and the phase he is in now;
// diagrams of the work itself live on the Work and Projects pages.

export const HERO = {
  hello: 'Hi, I’m Gopi.',
  title: 'I build the systems that help teams develop, test and ship software.',
  lede: [
    'Over eight years at Abzooba and NVIDIA, I have built the infrastructure that software and ML teams depend on: Python services and APIs, MLOps platforms and model serving, infrastructure as code, machine setup, and CI/CD pipelines. When something breaks, I trace the fault through every layer, from the operating system to the application code and the database.',
    'I am now completing an MS in Computer Science at Stony Brook University, focused on computer vision and vision-language models, so that I understand the models as well as the infrastructure that serves them.',
  ],
};

// Four pieces of work, two from NVIDIA and two from Abzooba, each told as the problem and what I did.
// `tone` is the career era the work belongs to (the same colors as the Work page's career chart).
export const HIGHLIGHTS = [
  {
    where: 'NVIDIA, 2025 - 2026', tone: 'lime', href: 'work/#pytorch-ci',
    title: 'PyTorch on Windows, tested on a real GPU',
    text: 'PyTorch had no continuous integration that tested its Windows builds on RTX GPUs. I designed and built RTX CI to fill that gap: a GitHub Actions workflow starts a Windows virtual machine on demand inside a Kubernetes pod on our own bare-metal machines, passes a physical RTX GPU through to it with VFIO, and tests the PyTorch build on it.',
  },
  {
    where: 'NVIDIA, 2025 - 2026', tone: 'lime', href: 'work/#pytorch-ci',
    title: 'Outbound-only job delivery',
    text: 'Self-hosted GitHub runners on Kubernetes are usually managed by the Actions Runner Controller. I designed and built an organization-local job query service instead: runners pull their jobs from it over outbound connections, so the GPU cluster never accepts inbound traffic, and a gateway screens each job before it runs.',
  },
  {
    where: 'Abzooba, 2020 - 2022', tone: 'teal', href: 'work/#xpresso',
    title: 'A local drive for datasets and models',
    text: 'Training and inference runs on Xpresso.ai needed a dependable record of the datasets and models they used. I built a data versioning system from scratch that served as a local drive for both: it hashed each dataset, tracked model artifacts, and kept their metadata in sync across cloud storage within transactions.',
  },
  {
    where: 'Abzooba, 2020 - 2022', tone: 'teal', href: 'work/#era-2',
    title: 'A framework migration on a tight schedule',
    text: 'The platform’s backend services ran on Flask. I migrated them to FastAPI within a short delivery window, and the move doubled API throughput and reduced tail latency.',
  },
];

// The strongest recent work, linked from the top of the home page.
// The Home "Now" section: this semester's projects at Stony Brook, each with its diagram.
export const NOW_PROJECTS = [
  {
    id: 'head-reconstruction', diagram: 'mesh', aspect: 'aspect-[2/1]', tone: 'pink', context: 'Computer Vision',
    title: '3D head reconstruction with GNM',
    text: 'SMIRK reconstructs a 3D face from a single photograph using the FLAME head model. I am replacing FLAME with GNM, a denser head model whose 383 expression controls are grouped by face region, then fine-tuning on the FEED dataset and comparing the results against the original SMIRK.',
    progress: true,
  },
  {
    id: 'vlm', diagram: 'vlm', aspect: 'aspect-[440/200]', tone: 'coral', context: 'Vision-language models',
    title: 'VLM course project',
    text: 'An applied project for the graduate vision-language models course, built on the standard pipeline: the image is cut into patches, a vision encoder embeds them, an adapter maps them into the language model, and the model reads image and text tokens together.',
  },
  {
    id: 'riscv', diagram: 'riscv', aspect: 'aspect-[440/200]', tone: 'teal', context: 'Computer Architecture',
    title: 'RISC-V CPU',
    text: 'A RISC-V processor that I am designing in SystemVerilog for the graduate computer architecture course, covering the five steps every instruction passes through: fetch, decode, execute, memory access and write-back.',
  },
];

export const LATEST = { label: 'Most recent work', text: 'At NVIDIA, I designed and built RTX CI, which tests PyTorch on Windows machines with RTX GPUs.', link: 'Read the case study', href: 'work/#pytorch-ci' };


// Eight years as a CI run. Stages pass one by one; the switch marks the move to NVIDIA
// (new company, role and team); the pivot marks the move from industry to the MS; the MS is the
// running stage; the full-time role is the deploy job, waiting for review.
export const CAREER_STEPS = [
  { kind: 'stage', time: eraYears('era-1'), name: 'Learn the craft on chatbots and APIs', tone: 'pink', org: 'Abzooba', role: eraRole('era-1'), sub: 'Chatbot services in Node.js, integrated with Slack, Salesforce and Facebook' },
  { kind: 'stage', time: eraYears('era-2'), name: 'Scale the data layer', tone: 'teal', org: 'Abzooba', role: eraRole('era-2'), sub: 'A data versioning service on Pachyderm and MinIO, and production Kubernetes debugging' },
  { kind: 'stage', time: eraYears('era-3'), name: 'Own the Xpresso.ai platform', tone: 'coral', org: 'Abzooba', role: eraRole('era-3'), sub: 'Core architect and technical lead of the Xpresso.ai MLOps platform; mentored four engineers' },
  { kind: 'switch', time: monthLabel(role('nvidia').from), name: 'Switch', tone: 'ink', org: 'New role, new team', sub: 'From leading MLOps product engineering to system software at NVIDIA, in a new role and team' },
  { kind: 'stage', time: eraYears('era-4'), name: 'Bring RTX GPUs to CI', tone: 'lime', org: 'NVIDIA', role: eraRole('era-4'), sub: 'Designed and built RTX CI for PyTorch on Windows' },
  { kind: 'pivot', time: '2026', name: 'Pivot', tone: 'accent', org: 'Industry to an MS', sub: 'From building platforms in industry to studying the models those platforms serve' },
  { kind: 'stage', time: eraYears('era-5'), name: 'Go deeper into vision and VLMs', tone: 'accent', org: 'Stony Brook', role: STUDY.title, why: 'Why: to understand the models I build infrastructure for', sub: 'Computer vision, vision-language models and computer architecture' },
  { kind: 'deploy', time: 'June 2027', name: 'Deploy: full-time role', tone: 'accent', org: 'Waiting for review', sub: 'A role in systems, infrastructure or applied AI' },
];
