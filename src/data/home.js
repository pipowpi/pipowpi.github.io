import { STUDY, role, eraYears, eraRole, monthLabel } from './career.js';

// Home page content. The home page is about who Gopi is and the phase he is in now;
// diagrams of the work itself live on the Work and Projects pages.

export const HERO = {
  hello: 'Hi, I’m Gopi.',
  title: 'I’ve built software and ML systems for eight years. Now I’m studying the models.',
  lede: [
    'At Abzooba I led the architecture of an MLOps platform, and at NVIDIA I designed and built RTX CI for PyTorch on Windows. I build applications and debug them across every layer, from application code and databases to the OS and cluster.',
  ],
};

// Four pieces of work, two from NVIDIA and two from Abzooba, kept concise for the Home overview.
// `tone` is the career era the work belongs to (the same colors as the Work page's career chart).
export const HIGHLIGHTS = [
  {
    where: 'NVIDIA, 2025 - 2026', tone: 'lime', href: 'work/#pytorch-ci',
    title: 'PyTorch on Windows, tested on a real GPU',
    text: 'On-demand Windows VMs on bare-metal Kubernetes with physical RTX GPUs passed through via VFIO.',
  },
  {
    where: 'NVIDIA, 2025 - 2026', tone: 'lime', href: 'work/#pytorch-ci',
    title: 'Outbound-only job delivery',
    text: 'Replaced Actions Runner Controller with a pull-based job service and pre-run gateway, eliminating inbound cluster access.',
  },
  {
    where: 'Abzooba, 2020 - 2022', tone: 'teal', href: 'work/#xpresso',
    title: 'A local drive for datasets and models',
    text: 'Built a dataset and model versioning layer on Pachyderm and MinIO, tracking hashes and metadata through training and inference.',
  },
  {
    where: 'Abzooba, 2020 - 2022', tone: 'teal', href: 'work/#era-2',
    title: 'A framework migration on a tight schedule',
    text: 'Migrated Xpresso.ai backend services from Flask to FastAPI under a short deadline, doubling throughput and cutting tail latency.',
  },
];

// The Home "Now" section: this semester's projects at Stony Brook, each with its visual stage.
export const NOW_PROJECTS = [
  {
    id: 'head-reconstruction', diagram: 'mesh', aspect: 'aspect-[2/1]', tone: 'accent', context: 'Computer Vision',
    title: '3D head reconstruction with GNM',
    text: 'Swapping FLAME for the denser GNM head model in SMIRK and fine-tuning on FEED.',
    progress: true,
  },
  {
    id: 'vlm', diagram: 'vlm', aspect: 'aspect-[440/200]', tone: 'accent', context: 'Vision-language models',
    title: 'VLM course project',
    text: 'An applied vision-language project built on patch embeddings, a vision encoder, an adapter and an LLM.',
  },
  {
    id: 'riscv', diagram: 'riscv', aspect: 'aspect-[440/200]', tone: 'accent', context: 'Computer Architecture',
    title: 'RISC-V CPU',
    text: 'Built an RV64IMA 2-wide superscalar RISC-V processor in SystemVerilog with Sv48 virtual memory, 2-way caches and an AXI4 bridge.',
  },
];

export const LATEST = { label: 'Most recent work', text: 'How RTX CI runs each PyTorch test job in a fresh Windows VM with its own RTX GPU.', link: 'Read the case study', href: 'work/#pytorch-ci' };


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
