import { STUDY, role, eraYears, eraRole, monthLabel } from './career.js';

// Home page content. The home page is about who Gopi is and the phase he is in now;
// diagrams of the work itself live on the Work and Projects pages.

export const HERO = {
  hello: 'Hi, I’m Gopi.',
  title: 'I build the systems that help teams develop, test and ship software.',
  lede: [
    'Over eight years at Abzooba and NVIDIA, I’ve worked across the stack: Python APIs, infrastructure as code, machine setup and monitoring, and CI/CD. When something breaks, I can find the cause at any layer, from the OS to the code to the database.',
    'I’m now studying for an MS in Computer Science at Stony Brook, focusing on computer vision and vision-language models. I want to understand the models as well as I understand the infrastructure around them.',
  ],
};

// Three results from the resume, shown as big numbers under the section tiles. `tone` is the career
// era the work belongs to (the same colors as the Work page's career chart).
export const HIGHLIGHTS = [
  { value: '0 → 1', label: 'RTX CI for PyTorch', ctx: 'Automated Windows CUDA testing, designed and built at NVIDIA', tone: 'lime', href: 'work/#nvidia' },
  { value: '75%', label: 'less inference compute', ctx: 'Model serving at Abzooba, with responses 200% faster', tone: 'teal', href: 'work/#abzooba' },
  { value: '10 min → <1 s', label: 'dashboard load time', ctx: 'Grafana and Prometheus telemetry at NVIDIA', tone: 'lime', href: 'work/#nvidia' },
];

// The strongest recent work, linked from the top of the home page.
export const LATEST = { label: 'Most recent work', text: 'At NVIDIA, I designed and built RTX CI for PyTorch on Windows.', link: 'Read the case study', href: 'work/#pytorch-ci' };


// This academic year, stop by stop. `state` drives the icon: running, queued.
export const PHASE = [
  { when: 'Fall 2026', what: 'This semester', state: 'running' },
  { when: 'Spring 2027', what: 'Final semester', state: 'queued' },
  { when: 'May 2027', what: 'Graduate', state: 'queued' },
  { when: 'June 2027', what: 'Available full-time', state: 'queued' },
];

// The "Right now" card: only what is not already said in the hero (the MS and the job search are).
export const NOW = [
  { icon: 'wrench', tone: 'pink', k: 'Building', v: 'A 3D head reconstruction model built on GNM, a RISC-V CPU, and a project for my vision-language models course.', href: 'projects/' },
  { icon: 'sparkle', tone: 'teal', k: 'Learning', v: 'How agents use tools. I’m building small agents that run locally on open models.' },
];

// Eight years as a CI run. Stages pass one by one; the switch marks the move to NVIDIA
// (new company, role and team); the pivot marks the move from industry to the MS; the MS is the
// running stage; the full-time role is the deploy job, waiting for review.
export const CAREER_STEPS = [
  { kind: 'stage', time: eraYears('era-1'), name: 'Learn the craft', tone: 'pink', org: 'Abzooba', role: eraRole('era-1'), sub: 'Chatbot services and their integrations' },
  { kind: 'stage', time: eraYears('era-2'), name: 'Make it scale', tone: 'teal', org: 'Abzooba', role: eraRole('era-2'), sub: 'DataOps versioning on Pachyderm and MinIO, production Kubernetes' },
  { kind: 'stage', time: eraYears('era-3'), name: 'Own the platform', tone: 'coral', org: 'Abzooba', role: eraRole('era-3'), sub: 'Core architect of the Xpresso.ai MLOps platform, mentored 4 engineers' },
  { kind: 'switch', time: monthLabel(role('nvidia').from), name: 'Switch', tone: 'ink', org: 'New role, new team', sub: 'From leading MLOps product engineering to system software at NVIDIA' },
  { kind: 'stage', time: eraYears('era-4'), name: 'Bring RTX GPUs to CI', tone: 'lime', org: 'NVIDIA', role: eraRole('era-4'), sub: 'Designed and built RTX CI for PyTorch on Windows' },
  { kind: 'pivot', time: '2026', name: 'Pivot', tone: 'accent', org: 'Industry to an MS', sub: 'To stop treating models and LLMs as a black box, and understand them well enough to build better infrastructure for them' },
  { kind: 'stage', time: eraYears('era-5'), name: 'Go deeper into vision and AI', tone: 'accent', org: 'Stony Brook', role: STUDY.title, why: 'Why: to understand the models I build infrastructure for', sub: 'Computer vision, VLMs and systems' },
  { kind: 'deploy', time: 'June 2027', name: 'Deploy: full-time role', tone: 'accent', org: 'Waiting for review', sub: 'Systems, infrastructure and applied AI' },
];

// The areas I work in, colored by topic (see TOPIC_TONE in site.js).
export const PILLARS = [
  { icon: 'code', motif: 'api', tools: ['Python', 'FastAPI', 'SQL', 'WebSockets'], tone: 'pink', title: 'Backend and APIs', sub: 'Python APIs, file handling and data services, and the databases behind them', href: 'work/#xpresso' },
  { icon: 'server', motif: 'gpuvm', tools: ['Kubernetes', 'Terraform', 'Ansible', 'KubeVirt'], tone: 'lime', title: 'Infrastructure and DevOps', sub: 'Infrastructure as code, machine setup, Kubernetes and GPU virtualization', href: 'work/#pytorch-ci' },
  { icon: 'branch', motif: 'pipeline', tools: ['GitHub Actions', 'Jenkins', 'Prometheus', 'Grafana'], tone: 'teal', title: 'CI/CD and monitoring', sub: 'Pipelines from build to deploy, RTX CI for PyTorch, Prometheus and Grafana', href: 'work/#pytorch-ci' },
  { icon: 'layers', motif: 'mlops', tools: ['PyTorch', 'MLflow', 'ONNX Runtime', 'VLMs'], tone: 'coral', title: 'ML platforms and vision', sub: 'MLOps platforms, and now 3D faces and vision-language models', href: 'projects/' },
];
